"""Offline authorization evidence contract. NOT a signature verifier or merge gate.

Both inputs must originate from independently authenticated, trusted readers.
Never deserialize candidate-supplied evidence and treat it as authorization.
"""
import re

SHA = re.compile(r"[0-9a-f]{40}", re.ASCII)
SCHEMA = "neryx.authorization.v1"


def validate_binding(expected, observed):
    """Return (bool, reason); strict comparison of trusted observations only."""
    keys = {"repository", "pr_number", "head_sha", "base_sha", "environment",
            "workflow_id", "reviewer_id"}
    fields = keys | {"schema", "run_id", "deployment_id", "conclusion", "decision"}
    if type(expected) is not dict or set(expected) != keys:
        return False, "invalid expected identity"
    if type(observed) is not dict or set(observed) != fields:
        return False, "invalid evidence shape"
    for record in (expected, observed):
        for key in ("head_sha", "base_sha"):
            if type(record[key]) is not str or not SHA.fullmatch(record[key]):
                return False, "invalid commit identity"
        for key in ("pr_number", "workflow_id", "reviewer_id"):
            if type(record[key]) is not int or record[key] <= 0:
                return False, "invalid numeric identity"
        for key in ("repository", "environment"):
            if type(record[key]) is not str or not record[key] or record[key].strip() != record[key]:
                return False, "invalid scope"
    for key in ("run_id", "deployment_id"):
        if type(observed[key]) is not int or observed[key] <= 0:
            return False, "invalid evidence identity"
    if observed["schema"] != SCHEMA:
        return False, "unsupported schema"
    if observed["decision"] != "approved" or observed["conclusion"] != "success":
        return False, "approval or successful deployment missing"
    if any(expected[key] != observed[key] for key in keys):
        return False, "authorization scope mismatch"
    return True, "binding matches; provenance must be independently verified"
