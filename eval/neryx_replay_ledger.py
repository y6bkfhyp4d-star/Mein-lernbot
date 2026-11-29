"""Isolated replay ledger prototype; not a production authorization gate.

Only trusted callers may initialize and use a dedicated local database in a
trusted persistent directory. Never use a candidate-supplied path or evidence.
No network, credentials, automatic deletion, merge or authorization operations.
"""
import sqlite3
import re
from pathlib import Path

REPO = re.compile(r"[A-Za-z0-9_-]+/[A-Za-z0-9_.-]+", re.ASCII)
MAX_ID = 2**63 - 1


def initialize_ledger(path):
    """Explicit first-time initialization; never replace an existing ledger."""
    try:
        path = Path(path)
        with path.open("xb"):
            pass
        with sqlite3.connect(path, timeout=2) as db:
            db.execute("CREATE TABLE consumed (repository TEXT NOT NULL, "
                       "run_id INTEGER NOT NULL, deployment_id INTEGER NOT NULL, "
                       "PRIMARY KEY(repository, run_id), UNIQUE(repository, deployment_id))")
        return True
    except (OSError, ValueError, TypeError, sqlite3.Error):
        return False


def consume_once(path, repository, run_id, deployment_id):
    """Atomically reserve both identifiers; True means reservation, not approval."""
    if (type(repository) is not str or not REPO.fullmatch(repository)
            or repository.split("/")[1] in (".", "..")):
        return False, "invalid repository"
    if any(type(x) is not int or not 1 <= x <= MAX_ID for x in (run_id, deployment_id)):
        return False, "invalid evidence identity"
    try:
        # mode=rw refuses to silently recreate missing persistent state.
        uri = Path(path).resolve().as_uri() + "?mode=rw"
        with sqlite3.connect(uri, uri=True, timeout=2) as db:
            db.execute("BEGIN IMMEDIATE")
            db.execute("INSERT INTO consumed(repository, run_id, deployment_id) VALUES (?, ?, ?)",
                       (repository.lower(), run_id, deployment_id))
        return True, "reserved once; authorization NOT established"
    except sqlite3.IntegrityError:
        return False, "evidence already reserved or integrity failure"
    except (OSError, ValueError, TypeError, sqlite3.Error):
        return False, "ledger unavailable"
