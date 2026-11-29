"""Read-only GitHub workflow-run metadata verifier, not authorization.

Call only from trusted code with trusted expected values and a read-only token.
A matching run is not proof of workflow contents, deployment or human approval.
"""
import json
import re
import urllib.request
import urllib.error

MAX_BYTES = 2 * 1024 * 1024
REPO = re.compile(r"[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+", re.ASCII)
SHA = re.compile(r"[0-9a-f]{40}", re.ASCII)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def verify_run(expected, token):
    """Return metadata match only; never grants authorization."""
    keys = {"repository", "run_id", "workflow_id", "path", "event",
            "head_sha", "head_branch", "run_attempt"}
    if type(expected) is not dict or set(expected) != keys:
        return False, "invalid expected identity"
    for key in ("run_id", "workflow_id", "run_attempt"):
        if type(expected[key]) is not int or expected[key] <= 0:
            return False, "invalid numeric identity"
    repo = expected["repository"]
    if (type(repo) is not str or not REPO.fullmatch(repo)
            or repo.split("/")[1] in (".", "..")):
        return False, "invalid repository"
    if type(expected["head_sha"]) is not str or not SHA.fullmatch(expected["head_sha"]):
        return False, "invalid head"
    for key in ("path", "event", "head_branch"):
        if type(expected[key]) is not str or not expected[key] or any(ord(c) < 32 or ord(c) == 127 for c in expected[key]):
            return False, "invalid scope"
    if type(token) is not str or not token or any(ord(c) < 33 or ord(c) > 126 for c in token):
        return False, "invalid credential"
    url = f"https://api.github.com/repos/{repo}/actions/runs/{expected['run_id']}"
    try:
        req = urllib.request.Request(url, method="GET", headers={
            "Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "NERYX-readonly-evidence",
        })
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=15) as response:
            if response.status != 200 or response.geturl() != url:
                return False, "unexpected API response"
            raw = response.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            return False, "response limit exceeded"
        run = json.loads(raw)
        if type(run) is not dict:
            return False, "invalid run response"
        for key in ("repository", "head_repository"):
            if type(run.get(key)) is not dict or run[key].get("full_name") != repo:
                return False, "repository mismatch"
        for key in keys - {"repository"}:
            actual = run.get("id" if key == "run_id" else key)
            if type(actual) is not type(expected[key]) or actual != expected[key]:
                return False, "run identity mismatch"
        if run.get("status") != "completed" or run.get("conclusion") != "success":
            return False, "run not successful"
    except (OSError, ValueError, TypeError, RecursionError):
        return False, "API evidence unavailable"
    return True, "run metadata matches; authorization NOT established"
