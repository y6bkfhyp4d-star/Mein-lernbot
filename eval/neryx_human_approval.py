"""Read-only approval history diagnostics, never an authorization decision.

Trusted caller supplies the expected run and reviewer/environment identities.
GitHub approval history does not expose a timestamp or attempt identifier.
"""
import json
import urllib.request
from neryx_run_provenance import verify_run, NoRedirect, MAX_BYTES


def inspect_approval(run_expected, reviewer_id, environment_id, environment, token):
    """Match a single unambiguous approval history record; deny uncertainty."""
    if any(type(x) is not int or x <= 0 for x in (reviewer_id, environment_id)):
        return False, "invalid approval identity"
    if type(environment) is not str or not environment or environment.strip() != environment:
        return False, "invalid environment"
    try:
        if verify_run(run_expected, token)[0] is not True:
            return False, "run metadata mismatch"
        if run_expected["run_attempt"] != 1:
            return False, "rerun approval association unavailable"
        base = "https://api.github.com/repos/{}/actions/runs/{}".format(
            run_expected["repository"], run_expected["run_id"])
        def read(suffix):
            url = base + suffix
            req = urllib.request.Request(url, method="GET", headers={
                "Authorization": "Bearer " + token,
                "Accept": "application/vnd.github+json",
                "X-GitHub-Api-Version": "2022-11-28",
                "User-Agent": "NERYX-readonly-evidence",
            })
            with urllib.request.build_opener(NoRedirect()).open(req, timeout=15) as response:
                if response.status != 200 or response.geturl() != url or response.headers.get("Link"):
                    raise ValueError("unexpected response or pagination")
                raw = response.read(MAX_BYTES + 1)
            if len(raw) > MAX_BYTES:
                raise ValueError("response limit")
            value = json.loads(raw)
            if type(value) is not list:
                raise ValueError("invalid response")
            return value
        records = read("/approvals")
        if len(records) != 1:
            return False, "approval history ambiguous or absent"
        record = records[0]
        if type(record) is not dict or record.get("state") != "approved":
            return False, "approval missing"
        user = record.get("user")
        if type(user) is not dict or type(user.get("id")) is not int or user["id"] != reviewer_id:
            return False, "reviewer mismatch"
        envs = record.get("environments")
        if type(envs) is not list or len(envs) != 1 or type(envs[0]) is not dict:
            return False, "environment ambiguous"
        env = envs[0]
        if type(env.get("id")) is not int or env["id"] != environment_id or env.get("name") != environment:
            return False, "environment mismatch"
        if read("/pending_deployments") != []:
            return False, "pending deployments remain"
        if verify_run(run_expected, token)[0] is not True:
            return False, "run changed during inspection"
    except Exception:
        return False, "approval evidence unavailable"
    return True, "approval history matches; authorization NOT established"
