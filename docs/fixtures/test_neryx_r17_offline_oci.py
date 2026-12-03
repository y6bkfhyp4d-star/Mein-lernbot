"""Offline contract only. Never imports an image into a daemon."""
import io, tarfile, unittest
from neryx_r17_offline_oci_verifier import ARCHIVE_CAP, digest, verify
from neryx_r17_oci_fixture import fixture, pack

EXPECTED = {
    'archive':'sha256:b8ea4d2c42f1fc3ddcb1ebbb01d7e320ac017df7164e0cc10e30ac6870298e39',
    'manifest':'sha256:f3faae2da27ea0891b7774b4dbfa087d133036ab92a60b25f39f5b1855dbab76',
    'config':'sha256:b6789a3141721d03a6cda32e7de1a0291678ccd9b8842fadb813186ced6e8a05',
}

class OfflineOCI(unittest.TestCase):
    def test_exact_pins(self):
        raw,pins=fixture()
        self.assertEqual(list(verify(raw,pins)), [pins[k] for k in ('archive','manifest','config')])
        self.assertEqual(raw,fixture()[0])
        self.assertEqual(pins, EXPECTED)
        self.assertEqual(len(raw), 20480)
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

    def test_archive_budget(self):
        for raw in (b'', bytes(ARCHIVE_CAP + 1)):
            with self.subTest(length=len(raw)), self.assertRaisesRegex(ValueError,'archive budget'):
                verify(raw,EXPECTED)

    def test_descriptor_closure(self):
        raw,pins=fixture()
        with tarfile.open(fileobj=io.BytesIO(raw),mode='r:') as tar:
            files={f.name:tar.extractfile(f).read() for f in tar}
        payload=b'Unreferenced inert text'
        missing=dict(files)
        layer = next(p for p in files if p.startswith('blobs/') and p.split('/')[-1] not in
                     {pins['manifest'][7:],pins['config'][7:]})
        del missing[layer]
        for name, changes, reason in (
            ('required layer missing', missing, 'missing descriptor blob'),
            ('extra unreferenced blob', {**files,'blobs/sha256/'+digest(payload)[7:]:payload}, 'unreferenced data'),
        ):
            with self.subTest(name=name), self.assertRaisesRegex(ValueError,reason):
                updated=pack(changes)
                verify(updated,{**pins,'archive':digest(updated)})

if __name__ == '__main__':
    unittest.main(verbosity=2)
