
import hashlib, io, json, re, tarfile, unittest

ARCHIVE_CAP = 2 * 1024 * 1024
JSON_CAP = 64 * 1024
MANIFEST = 'application/vnd.oci.image.manifest.v1+json'
INDEX = 'application/vnd.oci.image.index.v1+json'
CONFIG = 'application/vnd.oci.image.config.v1+json'
LAYER = 'application/vnd.oci.image.layer.v1.tar'
BLOB_NAME = re.compile(r'blobs/sha256/[0-9a-f]{64}')
HASH = re.compile(r'sha256:[0-9a-f]{64}')
def must(condition, why):
    if not condition: raise ValueError(why)
def digest(raw): return 'sha256:'+hashlib.sha256(raw).hexdigest()
def pairs(values):
    result = {}
    for key, value in values:
        must(key not in result, 'duplicate JSON key')
        result[key] = value
    return result
def load(raw):
    must(len(raw) <= JSON_CAP, 'JSON budget')
    parsed = json.loads(raw.decode('utf-8'), object_pairs_hook=pairs)
    must(isinstance(parsed, dict), 'JSON root')
    return parsed
def encode(value):
    return json.dumps(value, sort_keys=True, separators=(',',':'), allow_nan=False).encode()
def pack(files):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream,mode='w:',format=tarfile.USTAR_FORMAT) as tar:
        for path,body in sorted(files.items()):
            entry = tarfile.TarInfo(path)
            entry.size = len(body)
            entry.mode = 0o400
            tar.addfile(entry,io.BytesIO(body))
    return stream.getvalue()
def verify(raw, expected):
    must(type(raw) is bytes and 0 < len(raw) <= ARCHIVE_CAP, 'archive budget')
    for key in ('archive','manifest','config'):
        must(isinstance(expected.get(key),str) and HASH.fullmatch(expected[key]), 'external digest required')
    must(digest(raw) == expected['archive'], 'archive digest')
    files = {}
    with tarfile.open(fileobj=io.BytesIO(raw),mode='r:') as tar:
        for item in tar:
            must(len(files) < 16, 'entry count')
            must(item.isfile() and not item.issparse(), 'regular OCI entries only')
            must(item.name in ('oci-layout','index.json') or BLOB_NAME.fullmatch(item.name), 'OCI path')
            must(item.name not in files and item.size >= 0, 'unique OCI entry')
            data = tar.extractfile(item).read()
            must(len(data) == item.size, 'archive entry size')
            files[item.name] = data
        tail = raw[tar.offset:]
        must(len(tail) >= 1024 and not any(tail), 'archive termination')
    must('oci-layout' in files and 'index.json' in files, 'OCI layout missing')
    must(load(files['oci-layout']) == {'imageLayoutVersion':'1.0.0'}, 'OCI layout version')
    index = load(files['index.json'])
    must(type(index.get('schemaVersion')) is int and index['schemaVersion']==2 and index.get('mediaType')==INDEX, 'index schema')
    manifests = index.get('manifests')
    must(isinstance(manifests,list) and len(manifests)==1, 'single platform')
    must(isinstance(manifests[0],dict) and manifests[0].get('platform')=={'os':'linux','architecture':'amd64'}, 'manifest platform')
    used = {'oci-layout','index.json'}
    def read_descriptor(desc, media, expected_hash=None):
        must(isinstance(desc,dict) and desc.get('mediaType')==media, 'descriptor media type')
        must(not any(k in desc for k in ('urls','data','artifactType')), 'external descriptor data')
        claimed = desc.get('digest')
        must(isinstance(claimed,str) and HASH.fullmatch(claimed), 'descriptor digest shape')
        if expected_hash is not None: must(claimed==expected_hash, 'external descriptor pin')
        path = 'blobs/sha256/'+claimed[7:]
        must(path in files, 'missing descriptor blob')
        data = files[path]
        must(type(desc.get('size')) is int and desc['size']==len(data), 'descriptor size')
        must(digest(data)==claimed, 'descriptor bytes')
        used.add(path)
        return data
    manifest = load(read_descriptor(manifests[0],MANIFEST,expected['manifest']))
    must(type(manifest.get('schemaVersion')) is int and manifest['schemaVersion']==2 and manifest.get('mediaType')==MANIFEST, 'manifest schema')
    must('subject' not in manifest and 'artifactType' not in manifest, 'image manifest only')
    config = load(read_descriptor(manifest.get('config'),CONFIG,expected['config']))
    must(config.get('os')=='linux' and config.get('architecture')=='amd64' and 'variant' not in config, 'config platform')
    layers = manifest.get('layers')
    must(isinstance(layers,list) and 1 <= len(layers) <= 8, 'layer count')
    layer_bytes = [read_descriptor(l,LAYER) for l in layers]
    must(config.get('rootfs')=={'type':'layers','diff_ids':[digest(b) for b in layer_bytes]}, 'uncompressed DiffIDs')
    must(set(files)==used, 'unreferenced data')
    return expected['archive'],expected['manifest'],expected['config']

def fixture(*, layer_size_delta=0,diffid=None,platform='amd64'):
    def desc(media,raw):
        return {'mediaType':media,'size':len(raw),'digest':digest(raw)}
    layer = pack({'fixture-marker.txt':b'Non-executable NERYX storage fixture\n'})
    cfg = encode({'architecture':'amd64','os':'linux','config':{},
                  'rootfs':{'type':'layers','diff_ids':[diffid or digest(layer)]}})
    m = {'schemaVersion':2,'mediaType':MANIFEST,'config':desc(CONFIG,cfg),'layers':[desc(LAYER,layer)]}
    m['layers'][0]['size'] += layer_size_delta
    manifest = encode(m)
    entry = desc(MANIFEST,manifest)
    entry['platform'] = {'os':'linux','architecture':platform}
    idx = encode({'schemaVersion':2,'mediaType':INDEX,'manifests':[entry]})
    files = {'oci-layout':encode({'imageLayoutVersion':'1.0.0'}),'index.json':idx}
    for b in (manifest,cfg,layer):
        files['blobs/sha256/'+digest(b)[7:]] = b
    raw = pack(files)
    return raw,{'archive':digest(raw),'manifest':digest(manifest),'config':digest(cfg)}

class OfflineOCI(unittest.TestCase):
    def test_exact_pins(self):
        raw,pins=fixture()
        self.assertEqual(list(verify(raw,pins)), [pins[k] for k in ('archive','manifest','config')])
        self.assertEqual(raw,fixture()[0])
        print('LOCAL_FIXTURE_BYTES',len(raw),'PINS',pins)
    def test_missing_external_pin(self):
        raw,pins=fixture()
        del pins['config']
        with self.assertRaisesRegex(ValueError,'external digest'): verify(raw,pins)
    def test_wrong_archive_pin(self):
        raw,pins=fixture()
        pins['archive']=digest(b'wrong')
        with self.assertRaisesRegex(ValueError,'archive digest'): verify(raw,pins)
    def test_wrong_manifest_or_config_pin(self):
        raw,pins=fixture()
        for key in ('manifest','config'):
            changed=dict(pins); changed[key]=digest(b'wrong')
            with self.subTest(key=key),self.assertRaisesRegex(ValueError,'external descriptor pin'): verify(raw,changed)
    def test_descriptor_raw_bytes(self):
        raw,pins=fixture()
        with tarfile.open(fileobj=io.BytesIO(raw),mode='r:') as tar:
            files={f.name: tar.extractfile(f).read() for f in tar}
        path='blobs/sha256/'+pins['config'][7:]
        files[path]=files[path].replace(b'amd64',b'arm64')
        changed=pack(files)
        self.assertEqual(len(changed),len(raw))
        with self.assertRaisesRegex(ValueError,'descriptor bytes'):
            verify(changed,{**pins,'archive':digest(changed)})
    def test_descriptor_size(self):
        raw,pins=fixture(layer_size_delta=1)
        with self.assertRaisesRegex(ValueError,'descriptor size'): verify(raw,pins)
    def test_diffid(self):
        raw,pins=fixture(diffid=digest(b'wrong'))
        with self.assertRaisesRegex(ValueError,'uncompressed DiffIDs'): verify(raw,pins)
    def test_platform(self):
        raw,pins=fixture(platform='arm64')
        with self.assertRaisesRegex(ValueError,'manifest platform'): verify(raw,pins)

unittest.main(verbosity=2)
