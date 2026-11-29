import io
import json
import pathlib
import sys
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_run_provenance import verify_run, MAX_BYTES, NoRedirect


class Response(io.BytesIO):
    status = 200
    def geturl(self):
        return "https://api.github.com/repos/example/repo/actions/runs/56"


class RunProvenanceTests(unittest.TestCase):
    def setUp(self):
        self.expected = dict(repository="example/repo", run_id=56, workflow_id=12,
                             path=".github/workflows/test.yml", event="push",
                             head_sha="a"*40, head_branch="test", run_attempt=1)
        self.run = dict(self.expected)
        self.run["id"] = self.run.pop("run_id")
        self.run["repository"] = self.run["head_repository"] = {"full_name":"example/repo"}
        self.run.update(status="completed", conclusion="success")

    def check(self, raw=None, error=None):
        with patch("urllib.request.build_opener") as factory:
            opener = factory.return_value
            opener.open.side_effect = error
            opener.open.return_value = Response(json.dumps(self.run).encode() if raw is None else raw)
            result = verify_run(self.expected, "dummy-token")
            req = opener.open.call_args.args[0]
            self.assertEqual(req.get_method(), "GET")
            self.assertEqual(req.full_url, Response().geturl())
            self.assertEqual(opener.open.call_args.kwargs["timeout"], 15)
            self.assertIsInstance(factory.call_args.args[0], NoRedirect)
            return result

    def test_matching_metadata(self):
        ok, reason = self.check()
        self.assertTrue(ok)
        self.assertIn("NOT established", reason)

    def test_mismatches(self):
        for key, value in [("id",57),("workflow_id",13),("path","other.yml"),
                           ("event","pull_request"),("head_sha","b"*40),
                           ("head_branch","other"),("run_attempt",2),
                           ("repository",{"full_name":"other/repo"}),
                           ("head_repository",{"full_name":"fork/repo"}),
                           ("status","waiting"),("conclusion","skipped"),
                           ("workflow_id",True)]:
            with self.subTest(key=key,value=value):
                old = self.run[key]
                self.run[key] = value
                self.assertFalse(self.check()[0])
                self.run[key] = old

    def test_invalid_response(self):
        for raw in [b"{}", b"[]", b"not json", b"x"*(MAX_BYTES+1)]:
            with self.subTest(length=len(raw)):
                self.assertFalse(self.check(raw=raw)[0])

    def test_api_failure(self):
        for err in [TimeoutError(), HTTPError(Response().geturl(),403,"denied",{},None),
                    HTTPError(Response().geturl(),302,"redirect",{},None)]:
            with self.subTest(error=type(err).__name__):
                self.assertFalse(self.check(error=err)[0])

    def test_invalid_expected_no_network(self):
        with patch("urllib.request.build_opener") as factory:
            for changes in [{"repository":"example/.."},{"run_id":True},{"head_sha":"x"},
                            {"path":""},{"event":"push\n"},{"repository":"https://evil.test"}]:
                self.assertFalse(verify_run(dict(self.expected,**changes),"dummy-token")[0])
            self.assertFalse(verify_run(self.expected,"bad\n token")[0])
            factory.assert_not_called()

    def test_redirect_handler_denies(self):
        self.assertIsNone(NoRedirect().redirect_request(None,None,302,"",{},"https://other.example"))

if __name__ == "__main__":
    unittest.main()
