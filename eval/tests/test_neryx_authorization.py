import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from neryx_authorization import validate_binding, SCHEMA


class AuthorizationBindingTests(unittest.TestCase):
    def setUp(self):
        self.expected = dict(repository="example/repo", pr_number=103,
                             head_sha="a"*40, base_sha="b"*40,
                             environment="security-release", workflow_id=12,
                             reviewer_id=34)
        self.observed = dict(self.expected, schema=SCHEMA, run_id=56,
                             deployment_id=78, conclusion="success", decision="approved")

    def test_matching_binding(self):
        self.assertTrue(validate_binding(self.expected, self.observed)[0])

    def test_scope_mismatch(self):
        for key, value in dict(repository="other/repo", pr_number=104,
                               head_sha="c"*40, base_sha="d"*40,
                               environment="other", workflow_id=99,
                               reviewer_id=99).items():
            with self.subTest(key=key):
                self.assertFalse(validate_binding(self.expected, dict(self.observed, **{key:value}))[0])

    def test_missing_fields(self):
        for key in self.observed:
            with self.subTest(key=key):
                self.assertFalse(validate_binding(self.expected, {k:v for k,v in self.observed.items() if k != key})[0])

    def test_invalid_values(self):
        for key, value in [("run_id",True),("deployment_id",0),("pr_number",False),
                           ("head_sha","A"*40),("base_sha","b"*39),
                           ("decision","pending"),("conclusion","skipped"),
                           ("conclusion","failure"),("schema","v2")]:
            with self.subTest(key=key,value=value):
                self.assertFalse(validate_binding(self.expected,dict(self.observed,**{key:value}))[0])

    def test_extra_field(self):
        self.assertFalse(validate_binding(self.expected,dict(self.observed,verified=True))[0])

    def test_invalid_expected(self):
        self.assertFalse(validate_binding({},self.observed)[0])
        self.assertFalse(validate_binding(None,self.observed)[0])

if __name__ == "__main__":
    unittest.main()
