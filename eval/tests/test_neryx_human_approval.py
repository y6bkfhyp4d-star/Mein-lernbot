import io
import json
import pathlib
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_human_approval import inspect_approval


class Response(io.BytesIO):
    status = 200
    def __init__(self, url, value):
        super().__init__(json.dumps(value).encode())
        self.url = url
        self.headers = {}
    def geturl(self):
        return self.url


class ApprovalTests(unittest.TestCase):
    def setUp(self):
        self.run = dict(repository="example/repo", run_id=56, run_attempt=1)
        self.records = [{"state":"approved","user":{"id":34},
                         "environments":[{"id":78,"name":"lab"}]}]
        self.pending = []
        self.metadata = [(True,"match"),(True,"match")]

    def check(self):
        def open_response(req, timeout):
            self.assertEqual(req.get_method(),"GET")
            self.assertEqual(timeout,15)
            self.assertTrue(req.full_url.startswith("https://api.github.com/repos/example/repo/actions/runs/56/"))
            return Response(req.full_url,self.records if req.full_url.endswith("/approvals") else self.pending)
        with patch("neryx_human_approval.verify_run",side_effect=self.metadata), patch("urllib.request.build_opener") as factory:
            factory.return_value.open.side_effect = open_response
            return inspect_approval(self.run,34,78,"lab","dummy-token")

    def test_matching_history_not_authorization(self):
        ok, reason = self.check()
        self.assertTrue(ok)
        self.assertIn("NOT established",reason)

    def test_missing_or_ambiguous_history(self):
        original = self.records
        for records in ([],original*2,{},[None]):
            self.records = records
            self.assertFalse(self.check()[0])

    def test_wrong_identity_or_decision(self):
        for record in ({"state":"rejected"},{"state":"approved","user":{"id":35}},
                       {"state":"approved","user":{"id":34},"environments":[{"id":79,"name":"lab"}]},
                       {"state":"approved","user":{"id":34},"environments":[{"id":78,"name":"other"}]}):
            self.records = [record]
            self.assertFalse(self.check()[0])

    def test_pending(self):
        self.pending = [{"environment":{"id":78}}]
        self.assertFalse(self.check()[0])

    def test_rerun(self):
        self.run["run_attempt"] = 2
        self.assertFalse(self.check()[0])

    def test_changed_run(self):
        self.metadata = [(True,"match"),(False,"changed")]
        self.assertFalse(self.check()[0])

    def test_api_error(self):
        with patch("neryx_human_approval.verify_run",return_value=(True,"match")), patch("urllib.request.build_opener",side_effect=TimeoutError("dummy-token")):
            result = inspect_approval(self.run,34,78,"lab","dummy-token")
            self.assertFalse(result[0])
            self.assertNotIn("dummy-token",repr(result))

if __name__ == "__main__":
    unittest.main()
