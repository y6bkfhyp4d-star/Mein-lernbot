import pathlib
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_replay_ledger import initialize_ledger,consume_once


class ReplayLedgerTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.path = pathlib.Path(self.directory.name)/"ledger.sqlite"
        self.assertTrue(initialize_ledger(self.path))

    def reserve(self,run=12,deployment=34,repo="example/repo"):
        return consume_once(self.path,repo,run,deployment)[0]

    def test_duplicate(self):
        self.assertTrue(self.reserve())
        self.assertFalse(self.reserve())

    def test_each_identifier_unique(self):
        self.assertTrue(self.reserve())
        self.assertFalse(self.reserve(deployment=35))
        self.assertFalse(self.reserve(run=13))
        self.assertTrue(self.reserve(run=13,deployment=35))

    def test_repository_case(self):
        self.assertTrue(self.reserve())
        self.assertFalse(self.reserve(repo="Example/Repo"))

    def test_concurrent_reservations(self):
        barrier = Barrier(8)
        def attempt(_):
            barrier.wait(timeout=5)
            return self.reserve()
        with ThreadPoolExecutor(max_workers=8) as executor:
            self.assertEqual(sum(executor.map(attempt,range(8))),1)

    def test_no_reinitialization(self):
        self.assertTrue(self.reserve())
        self.assertFalse(initialize_ledger(self.path))
        self.assertFalse(self.reserve())

    def test_missing_and_corrupt_ledger(self):
        self.path.unlink()
        self.assertFalse(self.reserve())
        self.assertFalse(self.path.exists())
        self.path.write_bytes(b"invalid database")
        self.assertFalse(self.reserve())

    def test_invalid_inputs(self):
        for bad in (True,0,-1,2**63,"12",None):
            self.assertFalse(self.reserve(run=bad))
            self.assertFalse(self.reserve(deployment=bad))
        for repo in ("example/..","https://example/repo","",None):
            self.assertFalse(self.reserve(repo=repo))
        self.assertTrue(self.reserve())

if __name__ == "__main__":
    unittest.main()
