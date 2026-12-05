"""D4: lock logins for an email for 15 minutes after five wrong passwords (#4, #5).

Kept in memory, because the ERD has no column for failed attempts. The count is per email,
whether or not the account exists, so the replies never reveal which emails are registered.
A server restart clears the counters, which is acceptable for one local server.
"""
import threading
import time

MAX_FAILURES = 5
LOCK_SECONDS = 15 * 60

_lock = threading.Lock()
_failures: dict[str, list[float]] = {}  # email -> times of recent failures
_locked_until: dict[str, float] = {}


def seconds_locked(email: str) -> int:
    with _lock:
        remaining = _locked_until.get(email, 0) - time.monotonic()
        if remaining <= 0:
            _locked_until.pop(email, None)
            return 0
        return int(remaining) + 1


def record_failure(email: str) -> int:
    """Returns the attempts left before the lock; 0 means the email is now locked."""
    now = time.monotonic()
    with _lock:
        recent = [t for t in _failures.get(email, []) if now - t < LOCK_SECONDS] + [now]
        if len(recent) >= MAX_FAILURES:
            _failures.pop(email, None)
            _locked_until[email] = now + LOCK_SECONDS
            return 0
        _failures[email] = recent
        return MAX_FAILURES - len(recent)


def clear(email: str) -> None:
    with _lock:
        _failures.pop(email, None)
        _locked_until.pop(email, None)
