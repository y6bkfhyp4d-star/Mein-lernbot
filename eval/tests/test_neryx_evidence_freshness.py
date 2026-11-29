import pathlib
import sys
import unittest
from datetime import datetime, timedelta, timezone

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_evidence_freshness import check_freshness


class FreshnessTests(unittest.TestCase):
    def setUp(self):
        t = datetime(2026, 11, 29, 12, tzinfo=timezone.utc)
        self.args = dict(requested_at=t, approved_at=t+timedelta(seconds=10),
                         completed_at=t+timedelta(seconds=20), now=t+timedelta(seconds=30))

    def check(self, **overrides):
        return check_freshness(**dict(self.args, **overrides))

    def test_valid(self):
        ok, reason = self.check()
        self.assertTrue(ok)
        self.assertIn("NOT established", reason)

    def test_age_boundary(self):
        t = self.args["requested_at"]
        self.assertTrue(self.check(now=t+timedelta(seconds=900))[0])
        self.assertFalse(self.check(now=t+timedelta(seconds=900,microseconds=1))[0])

    def test_invalid_chronology(self):
        t = self.args["requested_at"]
        for override in (dict(approved_at=t-timedelta(seconds=1)),
                         dict(completed_at=t),
                         dict(now=t+timedelta(seconds=19))):
            with self.subTest(override=override):
                self.assertFalse(self.check(**override)[0])

    def test_invalid_timestamps(self):
        t = self.args["requested_at"]
        for key in self.args:
            for bad in (None, "2026-11-29", t.replace(tzinfo=None),
                        t.astimezone(timezone(timedelta(hours=1)))):
                with self.subTest(key=key,bad=bad):
                    self.assertFalse(self.check(**{key:bad})[0])

    def test_policy_bound(self):
        for bad in (True, 0, -1, 901, 30.5, "900"):
            self.assertFalse(self.check(max_age_seconds=bad)[0])
        self.assertTrue(self.check(max_age_seconds=30)[0])
        self.assertFalse(self.check(max_age_seconds=29)[0])

if __name__ == "__main__":
    unittest.main()
