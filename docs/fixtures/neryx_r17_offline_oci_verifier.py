
import hashlib, io, json, re, tarfile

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
