"""Deterministic, inert fixture for the offline verifier contract."""
import io, json, tarfile
from neryx_r17_offline_oci_verifier import CONFIG, INDEX, LAYER, MANIFEST, digest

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
