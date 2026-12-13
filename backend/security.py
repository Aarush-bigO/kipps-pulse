import hashlib
import hmac
import os
import time
import uuid
from collections import defaultdict, deque
from typing import Deque, Dict, Tuple


def generate_request_id() -> str:
    return f"req_{uuid.uuid4().hex[:16]}"


def sign_payload(raw_body: bytes, secret: str, timestamp: int | None = None) -> str:
    """Production-grade webhook signature header: t=<unix_ts>,v1=<hex_hmac_sha256>."""
    ts = int(timestamp if timestamp is not None else time.time())
    signed_content = f"{ts}.".encode("utf-8") + raw_body
    sig = hmac.new(secret.encode("utf-8"), signed_content, hashlib.sha256).hexdigest()
    return f"t={ts},v1={sig}"


def verify_signature(
    raw_body: bytes,
    header_value: str,
    secret: str,
    tolerance_seconds: int = 300,
) -> Tuple[bool, str]:
    """
    Constant-time HMAC-SHA256 verification with replay-attack timestamp window.
    """
    if not header_value:
        return False, "Missing X-Kipps-Signature header"

    parts: Dict[str, str] = {}
    for item in header_value.split(","):
        if "=" in item:
            k, v = item.strip().split("=", 1)
            parts[k.strip()] = v.strip()

    ts_raw = parts.get("t")
    v1 = parts.get("v1")
    if not ts_raw or not v1 or not ts_raw.isdigit():
        return False, "Malformed X-Kipps-Signature header (expected t=<ts>,v1=<sig>)"

    ts = int(ts_raw)
    if abs(int(time.time()) - ts) > tolerance_seconds:
        return False, "Webhook timestamp outside replay tolerance window"

    signed_content = f"{ts}.".encode("utf-8") + raw_body
    expected = hmac.new(secret.encode("utf-8"), signed_content, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, v1):
        return False, "Invalid HMAC-SHA256 signature"

    return True, "ok"


class SlidingWindowRateLimiter:
    """In-memory per-key sliding window rate limiter (Production-grade 429 protection)."""

    def __init__(self, max_requests: int = 60, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def allow(self, key: str) -> Tuple[bool, int]:
        now = time.monotonic()
        q = self._hits[key]
        cutoff = now - self.window_seconds
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= self.max_requests:
            retry_after = max(1, int(self.window_seconds - (now - q[0])))
            return False, retry_after
        q.append(now)
        return True, 0


def is_signature_enforced() -> bool:
    return os.getenv("KIPPS_ENFORCE_SIGNATURE", "false").lower() in ("1", "true", "yes")
