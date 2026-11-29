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


def inspect_live_evidence(expected, observed, run_expected, times, token,
                          *, pr_expected, environment_id):
    """Bracket diagnostics with PR checks; never authorize or mutate GitHub."""
    from neryx_pr_identity import verify_pr
    from neryx_human_approval import inspect_approval

    result = {
        "schema": "neryx.authorization-live-diagnostics.v1",
        "authorized": False,
        "checks": dict(pr_cross_binding="not_run", pr_before="not_run",
                       evidence="not_run", approval_history="not_run",
                       pr_after="not_run"),
        "blockers": ["deployment_association_unverified",
                     "historical_base_binding_unverified",
                     "approval_timestamp_unverified",
                     "reviewer_independence_unverified",
                     "replay_protection_unverified",
                     "independent_enforcement_unverified"],
    }
    checks = result["checks"]
    try:
        checks["pr_cross_binding"] = "failed"
        if validate_binding(expected, observed)[0] is not True:
            return result
        if type(pr_expected) is not dict or type(run_expected) is not dict:
            return result
        for key in ("repository", "pr_number", "head_sha", "base_sha"):
            actual = pr_expected.get(key)
            if type(actual) is not type(expected[key]) or actual != expected[key]:
                return result
        if pr_expected.get("head_ref") != run_expected.get("head_branch"):
            return result
        if type(environment_id) is not int or environment_id <= 0:
            return result
        checks["pr_cross_binding"] = "matched"
        checks["pr_before"] = "failed"
        if verify_pr(pr_expected, token)[0] is not True:
            return result
        checks["pr_before"] = "matched"
        checks["evidence"] = "failed"
        diagnostic = inspect_evidence(expected, observed, run_expected, times, token)
        required = {"binding", "cross_binding", "freshness", "run_metadata"}
        if set(diagnostic["checks"]) != required or any(
                diagnostic["checks"][key] != "matched" for key in required):
            return result
        checks["evidence"] = "matched"
        checks["approval_history"] = "failed"
        if inspect_approval(run_expected, expected["reviewer_id"],
                            environment_id, expected["environment"], token)[0] is not True:
            return result
        checks["approval_history"] = "matched"
        checks["pr_after"] = "failed"
        if verify_pr(pr_expected, token)[0] is not True:
            return result
        checks["pr_after"] = "matched"
    except Exception:
        return result
    return result
