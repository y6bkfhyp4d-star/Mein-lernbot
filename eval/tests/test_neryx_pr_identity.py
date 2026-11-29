import io
import json
import pathlib
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_pr_identity import verify_pr
from neryx_run_provenance import MAX_BYTES, NoRedirect


class Response(io.BytesIO):
    status = 200
    def geturl(self):
        return "https://api.github.com/repos/example/repo/pulls/103"


class PRIdentityTests(unittest.TestCase):
    def setUp(self):
        self.expected = dict(repository="example/repo", pr_number=103,
                             head_sha="a"*40, base_sha="b"*40,
                             head_ref="candidate", base_ref="main")
        self.pr = dict(number=103, state="open", merged=False,
                       head=dict(sha="a"*40, ref="candidate", repo={"full_name":"example/repo"}),
                       base=dict(sha="b"*40, ref="main", repo={"full_name":"example/repo"}))

    def check(self, raw=None, error=None):
        with patch("urllib.request.build_opener") as factory:
            opener = factory.return_value
            opener.open.side_effect = error
            opener.open.return_value = Response(json.dumps(self.pr).encode() if raw is None else raw)
            result = verify_pr(self.expected, "dummy-token")
            req = opener.open.call_args.args[0]
            self.assertEqual(req.get_method(), "GET")
            self.assertEqual(req.full_url, Response().geturl())
            self.assertEqual(opener.open.call_args.kwargs["timeout"],15)
            self.assertIsInstance(factory.call_args.args[0],NoRedirect)
            return result

    def test_matching_identity_not_authorization(self):
        ok, reason = self.check()
        self.assertTrue(ok)
        self.assertIn("NOT established",reason)

    def test_commit_branch_repository_mismatches(self):
        for side in ("head","base"):
            for key,value in [("sha","c"*40),("ref","other"),("repo",None),
                              ("repo",{"full_name":"other/repo"})]:
                with self.subTest(side=side,key=key):
                    old = self.pr[side][key]
                    self.pr[side][key] = value
                    self.assertFalse(self.check()[0])
                    self.pr[side][key] = old

    def test_state_number_and_merge_mismatches(self):
        for key,value in [("state","closed"),("merged",True),("merged",None),
                          ("merged",0),("number",104),("number",True)]:
            old = self.pr[key]
            self.pr[key] = value
            self.assertFalse(self.check()[0])
            self.pr[key] = old

    def test_invalid_response(self):
        for raw in [b"{}",b"[]",b"not json",b"x"*(MAX_BYTES+1)]:
            self.assertFalse(self.check(raw=raw)[0])

    def test_api_failure(self):
        result = self.check(error=TimeoutError("dummy-token"))
        self.assertFalse(result[0])
        self.assertNotIn("dummy-token",repr(result))

    def test_invalid_expected_no_network(self):
        with patch("urllib.request.build_opener") as factory:
            for changes in [{"repository":"example/.."},{"pr_number":True},
                            {"head_sha":"x"},{"base_ref":"main\n"},{"head_ref":""}]:
                self.assertFalse(verify_pr(dict(self.expected,**changes),"dummy-token")[0])
            self.assertFalse(verify_pr(self.expected,"bad\n token")[0])
            factory.assert_not_called()

if __name__ == "__main__":
    unittest.main()
