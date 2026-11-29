"""Offline freshness constraints for independently authenticated evidence.

This module does not authenticate timestamps, prevent replay by itself, or grant
authorization. The caller must supply a trusted UTC clock and independently
verified event times and current PR identity. No network or persistent writes.
"""
from datetime import datetime, timezone


def check_freshness(*, now, requested_at, approved_at, completed_at,
                    max_age_seconds=900):
    """Check chronological order and bounded age; never grants authorization."""
    if type(max_age_seconds) is not int or not 1 <= max_age_seconds <= 900:
        return False, "invalid freshness policy"
    times = (requested_at, approved_at, completed_at, now)
    if any(type(t) is not datetime or t.tzinfo is not timezone.utc for t in times):
        return False, "trusted UTC timestamps required"
    if not requested_at <= approved_at <= completed_at <= now:
        return False, "inconsistent evidence chronology"
    if (now - requested_at).total_seconds() > max_age_seconds:
        return False, "evidence expired"
    return True, "freshness constraints match; authorization NOT established"
