"""Read-only current PR identity diagnostics, not a merge gate.

Expected identity must come from trusted policy, not candidate input.
A point-in-time match cannot prevent subsequent changes.
"""
import json
import urllib.request
from neryx_run_provenance import REPO, SHA, NoRedirect, MAX_BYTES


def verify_pr(expected, token):
    keys = {"repository", "pr_number", "head_sha", "base_sha",
            "head_ref", "base_ref"}
    if type(expected) is not dict or set(expected) != keys:
        return False, "invalid expected identity"
    repo = expected["repository"]
    if type(repo) is not str or not REPO.fullmatch(repo) or repo.split("/")[1] in (".", ".."):
        return False, "invalid repository"
    if type(expected["pr_number"]) is not int or expected["pr_number"] <= 0:
        return False, "invalid PR number"
    for key in ("head_sha", "base_sha"):
        if type(expected[key]) is not str or not SHA.fullmatch(expected[key]):
            return False, "invalid commit identity"
    for key in ("head_ref", "base_ref"):
        value = expected[key]
        if type(value) is not str or not value or any(ord(c) < 33 or ord(c) == 127 for c in value):
            return False, "invalid branch"
    if type(token) is not str or not token or any(ord(c) < 33 or ord(c) > 126 for c in token):
        return False, "invalid credential"
    url = f"https://api.github.com/repos/{repo}/pulls/{expected['pr_number']}"
    try:
        req = urllib.request.Request(url, method="GET", headers={
            "Authorization": "Bearer " + token,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "NERYX-readonly-evidence",
            "Cache-Control": "no-cache",
        })
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=15) as response:
            if response.status != 200 or response.geturl() != url:
                return False, "unexpected API response"
            raw = response.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            return False, "response limit exceeded"
        pr = json.loads(raw)
        if type(pr) is not dict or type(pr.get("number")) is not int or pr["number"] != expected["pr_number"]:
            return False, "PR identity mismatch"
        if pr.get("state") != "open" or pr.get("merged") is not False:
            return False, "PR not open and unmerged"
        for side in ("head", "base"):
            record = pr.get(side)
            if type(record) is not dict or type(record.get("repo")) is not dict:
                return False, "repository unavailable"
            if record["repo"].get("full_name") != repo:
                return False, "repository mismatch"
            if record.get("sha") != expected[side+"_sha"] or record.get("ref") != expected[side+"_ref"]:
                return False, "commit or branch mismatch"
    except Exception:
        return False, "PR evidence unavailable"
    return True, "current PR metadata matches; authorization NOT established"
