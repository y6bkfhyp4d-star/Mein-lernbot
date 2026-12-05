#!/usr/bin/env python3
"""Read-only preflight for an already fetched, trusted synthetic-merge checkout."""
import argparse
import json
import os
import re
import subprocess
from dataclasses import asdict, dataclass

OID = re.compile(r"[0-9a-f]{40}\Z")
ZERO = "0" * 40
MAX_PATHS, MAX_FILE, MAX_SOURCE = 30, 70_000, 500_000
SUPPORTED = re.compile(r"\.(?:[cm]?js|py|rb|json|ya?ml)\Z", re.ASCII)


@dataclass(frozen=True)
class Entry:
    path: str
    status: str
    previous_blob: str | None
    blob: str | None
    mode: str
    size: int
    previous_mode: str | None = None
    previous_size: int | None = None

    @property
    def eligible(self):
        return self.blob is not None and bool(SUPPORTED.search(self.path))


def entries_by_path(entries):
    result = {}
    for entry in entries:
        if entry.path in result:
            raise ValueError("duplicate inventory path")
        result[entry.path] = entry
    return result


def budget(entries):
    entries = entries_by_path(entries).values()
    eligible = [row for row in entries if row.eligible]
    count, source_bytes = len(entries), sum(row.size for row in eligible)
    reasons = []
    if count > MAX_PATHS:
        reasons.append("path-limit")
    if any(row.size > MAX_FILE for row in eligible):
        reasons.append("file-limit")
    if source_bytes > MAX_SOURCE:
        reasons.append("total-limit")
    return {"budget_ok": not reasons, "paths": count, "eligible": len(eligible),
            "source_bytes": source_bytes, "reserve": MAX_SOURCE - source_bytes,
            "reasons": reasons}


def partition_budget(inventory, parts):
    """Reference acceptance invariant only; the CLI does not dispatch parts."""
    expected = entries_by_path(inventory)
    actual = entries_by_path(row for part in parts for row in part)
    if actual != expected:
        raise ValueError("partition does not equal pinned inventory")
    return budget(expected.values())


def git(repo, *args, data=None):
    if any(k.startswith("GIT_") for k in os.environ):
        env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    else:
        env = dict(os.environ)
    env.update(GIT_OPTIONAL_LOCKS="0", GIT_NO_REPLACE_OBJECTS="1",
               GIT_NO_LAZY_FETCH="1", LC_ALL="C")
    r = subprocess.run(["git", "-C", repo, *args], input=data, capture_output=True,
                       env=env, timeout=15, check=False)
    if r.returncode:
        raise ValueError("Git inventory read failed")
    return r.stdout


def valid_path(name):
    # JavaScript String.length counts UTF-16 code units, not Python code points.
    return (bool(name) and len(name.encode("utf-16-le")) // 2 <= 240
            and not any(x in ("", ".", "..") for x in name.split("/"))
            and not any(ord(c) < 32 or ord(c) == 127 for c in name)
            and "\\" not in name)


def snapshot(repo, base, head, merge):
    if any(not OID.fullmatch(x) or x == ZERO for x in (base, head, merge)):
        raise ValueError("use full nonzero SHA-1 commit IDs")
    if any(git(repo, "cat-file", "-t", oid).strip() != b"commit" for oid in (base, head, merge)):
        raise ValueError("pinned object is not a commit")
    commit = git(repo, "cat-file", "commit", merge).split(b"\n\n", 1)[0].splitlines()
    parents = [line[7:].decode("ascii") for line in commit if line.startswith(b"parent ")]
    trees = [line[5:].decode("ascii") for line in commit if line.startswith(b"tree ")]
    if parents != [base, head] or len(trees) != 1 or not OID.fullmatch(trees[0]):
        raise ValueError("merge identity does not match pinned base/head")
    raw = git(repo, "diff-tree", "--no-commit-id", "-r", "--raw", "--no-abbrev",
              "--no-renames", "--no-relative", "--ignore-submodules=none", "-z", base, merge)
    fields = raw.split(b"\0")
    if fields.pop() != b"" or len(fields) % 2:
        raise ValueError("invalid Git inventory frame")
    pending = []
    for header, path in zip(fields[::2], fields[1::2]):
        match = re.fullmatch(rb":(000000|100644|100755) (000000|100644|100755) "
                             rb"([0-9a-f]{40}) ([0-9a-f]{40}) ([AMD])", header)
        if not match:
            raise ValueError("unsupported Git mode or change status")
        old_mode, mode, old, blob, status = (x.decode("ascii") for x in match.groups())
        expected = {"A": (False, True), "M": (True, True), "D": (True, False)}[status]
        if (old != ZERO, blob != ZERO) != expected or (old_mode != "000000", mode != "000000") != expected:
            raise ValueError("inconsistent Git inventory metadata")
        name = path.decode("utf-8")
        if not valid_path(name):
            raise ValueError("unsupported inventory path")
        pending.append((name, status, old, blob, old_mode, mode))
    if len(pending) > MAX_PATHS:
        raise ValueError("inventory path limit exceeded")
    ids = sorted({oid for _, _, old, new, _, _ in pending for oid in (old, new) if oid != ZERO})
    sizes = {}
    if ids:
        out = git(repo, "cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)",
                  data=("\n".join(ids) + "\n").encode())
        for line in out.decode("ascii").splitlines():
            match = re.fullmatch(r"([0-9a-f]{40}) blob (0|[1-9][0-9]*)", line)
            if not match or match[1] in sizes:
                raise ValueError("unverified blob metadata")
            sizes[match[1]] = int(match[2])
        if set(sizes) != set(ids):
            raise ValueError("incomplete blob metadata")
    entries = [Entry(path, status, old if old != ZERO else None, new if new != ZERO else None,
                     mode if new != ZERO else old_mode, sizes.get(new, 0),
                     old_mode if old != ZERO else None, sizes.get(old))
               for path, status, old, new, old_mode, mode in pending]
    return trees[0], list(entries_by_path(entries).values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", required=True)
    for name in ("base", "head", "merge"):
        parser.add_argument("--" + name, required=True)
    args = parser.parse_args()
    try:
        tree, entries = snapshot(args.repo, args.base, args.head, args.merge)
        result = budget(entries)
    except (ValueError, OSError, subprocess.SubprocessError) as err:
        parser.exit(2, f"preflight unavailable: {err.__class__.__name__}\n")
    print(json.dumps({"base": args.base, "head": args.head, "merge": args.merge, "tree": tree,
                      **result, "inventory": [asdict(row) for row in entries]}, ensure_ascii=True))
    return 0 if result["budget_ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
