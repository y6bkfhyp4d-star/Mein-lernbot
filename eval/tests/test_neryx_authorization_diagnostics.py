import pathlib
import sys
import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_authorization_diagnostics import inspect_evidence
from neryx_authorization import SCHEMA


class DiagnosticTests(unittest.TestCase):
    def setUp(self):
        self.expected = dict(repository="example/repo", pr_number=103,
                             head_sha="a"*40, base_sha="b"*40,
                             environment="security-release", workflow_id=12,
                             reviewer_id=34)
        self.observed = dict(self.expected, schema=SCHEMA, run_id=56,
                             deployment_id=78, conclusion="success", decision="approved")
        self.run = dict(repository="example/repo", head_sha="a"*40, workflow_id=12,
                        run_id=56, path=".github/workflows/test.yml", event="push",
                        head_branch="test", run_attempt=1)
        t = datetime(2026, 11, 29, tzinfo=timezone.utc)
        self.times = dict(requested_at=t, approved_at=t+timedelta(seconds=1),
                          completed_at=t+timedelta(seconds=2), now=t+timedelta(seconds=3))

    def inspect(self):
        result = inspect_evidence(self.expected, self.observed, self.run,
                                  self.times, "dummy-token")
        self.assertIs(result["authorized"], False)
        self.assertTrue(result["blockers"])
        self.assertNotIn("dummy-token", repr(result))
        return result

    @patch("neryx_authorization_diagnostics.verify_run", return_value=(True,"matched"))
    def test_all_partial_checks_match_but_blocked(self, verify):
        result = self.inspect()
        self.assertEqual(set(result["checks"].values()), {"matched"})
        verify.assert_called_once_with(self.run, "dummy-token")

    @patch("neryx_authorization_diagnostics.verify_run")
    def test_binding_failure_short_circuit(self, verify):
        self.observed["base_sha"] = "c"*40
        result = self.inspect()
        self.assertEqual(result["checks"]["binding"], "failed")
        verify.assert_not_called()

    @patch("neryx_authorization_diagnostics.verify_run")
    def test_cross_binding_mismatches(self, verify):
        for key, value in dict(repository="other/repo", head_sha="c"*40,
                               workflow_id=13, run_id=57).items():
            with self.subTest(key=key):
                original = self.run[key]
                self.run[key] = value
                self.assertEqual(self.inspect()["checks"]["cross_binding"], "failed")
                self.run[key] = original
        verify.assert_not_called()

    @patch("neryx_authorization_diagnostics.verify_run")
    def test_expired_short_circuit(self, verify):
        self.times["now"] += timedelta(seconds=901)
        self.assertEqual(self.inspect()["checks"]["freshness"], "failed")
        verify.assert_not_called()

    @patch("neryx_authorization_diagnostics.verify_run", return_value=(False,"unavailable"))
    def test_api_failure(self, verify):
        self.assertEqual(self.inspect()["checks"]["run_metadata"], "failed")

    @patch("neryx_authorization_diagnostics.verify_run", side_effect=RuntimeError("dummy-token"))
    def test_exception_does_not_leak(self, verify):
        self.assertEqual(self.inspect()["checks"]["run_metadata"], "failed")

    @patch("neryx_authorization_diagnostics.verify_run")
    def test_missing_timestamps(self, verify):
        del self.times["approved_at"]
        self.assertEqual(self.inspect()["checks"]["freshness"], "failed")
        verify.assert_not_called()

class LiveDiagnosticTests(unittest.TestCase):
    def setUp(self):
        fixture = DiagnosticTests()
        fixture.setUp()
        self.expected, self.observed = fixture.expected, fixture.observed
        self.run, self.times = fixture.run, fixture.times
        self.pr = {key:self.expected[key] for key in ("repository","pr_number","head_sha","base_sha")}
        self.pr.update(head_ref="test",base_ref="main")

    def check(self, pr_results=((True,"match"),(True,"match")),
              approval=(True,"match"), run=(True,"match")):
        from neryx_authorization_diagnostics import inspect_live_evidence
        with patch("neryx_pr_identity.verify_pr",side_effect=pr_results) as pr, \
             patch("neryx_human_approval.inspect_approval",return_value=approval) as human, \
             patch("neryx_authorization_diagnostics.verify_run",return_value=run) as metadata:
            result = inspect_live_evidence(self.expected,self.observed,self.run,self.times,
                                           "dummy-token",pr_expected=self.pr,environment_id=78)
            self.assertIs(result["authorized"],False)
            self.assertTrue(result["blockers"])
            self.assertNotIn("dummy-token",repr(result))
            return result,pr.call_count,human.call_count,metadata.call_count

    def test_all_match_still_denied(self):
        result,pr,human,metadata = self.check()
        self.assertEqual(set(result["checks"].values()),{"matched"})
        self.assertEqual((pr,human,metadata),(2,1,1))

    def test_pr_changes_after_evidence(self):
        result,pr,human,metadata = self.check(pr_results=((True,"match"),(False,"changed")))
        self.assertEqual(result["checks"]["pr_after"],"failed")
        self.assertEqual((pr,human,metadata),(2,1,1))

    def test_pr_before_failure(self):
        result,pr,human,metadata = self.check(pr_results=((False,"changed"),))
        self.assertEqual(result["checks"]["pr_before"],"failed")
        self.assertEqual((pr,human,metadata),(1,0,0))

    def test_approval_failure(self):
        result,pr,human,metadata = self.check(approval=(False,"missing"))
        self.assertEqual(result["checks"]["approval_history"],"failed")
        self.assertEqual((pr,human,metadata),(1,1,1))

    def test_evidence_failure(self):
        result,pr,human,metadata = self.check(run=(False,"unavailable"))
        self.assertEqual(result["checks"]["evidence"],"failed")
        self.assertEqual((pr,human,metadata),(1,0,1))

    def test_cross_binding_failure(self):
        for key,value in [("base_sha","c"*40),("head_sha","d"*40),
                          ("head_ref","other"),("pr_number",104),("repository","other/repo")]:
            with self.subTest(key=key):
                old = self.pr[key]
                self.pr[key] = value
                result,pr,human,metadata = self.check()
                self.assertEqual(result["checks"]["pr_cross_binding"],"failed")
                self.assertEqual((pr,human,metadata),(0,0,0))
                self.pr[key] = old


if __name__ == "__main__":
    unittest.main()
