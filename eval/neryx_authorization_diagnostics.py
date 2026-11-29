"""Diagnostic composition of evidence checks; never an authorization decision.

Only a trusted caller may supply expected identity, independently obtained
observations, timestamps and a read-only token. No merge or write operations.
"""
from neryx_authorization import validate_binding
from neryx_run_provenance import verify_run
from neryx_evidence_freshness import check_freshness


def inspect_evidence(expected, observed, run_expected, times, token):
    """Return structured diagnostics; authorization is unconditionally denied."""
    result = {
        "schema": "neryx.authorization-diagnostics.v1",
        "authorized": False,
        "checks": dict(binding="not_run", cross_binding="not_run",
                       freshness="not_run", run_metadata="not_run"),
        "blockers": ["human_approval_provenance_unverified",
                     "deployment_association_unverified",
                     "current_pr_identity_unverified",
                     "replay_protection_unverified",
                     "independent_enforcement_unverified"],
    }
    checks = result["checks"]
    try:
        checks["binding"] = "failed"
        if validate_binding(expected, observed)[0] is not True:
            return result
        checks["binding"] = "matched"
        checks["cross_binding"] = "failed"
        if type(run_expected) is not dict:
            return result
        for key in ("repository", "head_sha", "workflow_id", "run_id"):
            actual = run_expected.get(key)
            if type(actual) is not type(observed[key]) or actual != observed[key]:
                return result
        checks["cross_binding"] = "matched"
        checks["freshness"] = "failed"
        if type(times) is not dict or check_freshness(**times)[0] is not True:
            return result
        checks["freshness"] = "matched"
        checks["run_metadata"] = "failed"
        if verify_run(run_expected, token)[0] is not True:
            return result
        checks["run_metadata"] = "matched"
    except Exception:
        # Never expose credentials, arbitrary API errors or supplied evidence.
        return result
    return result
