import json
import os
import tempfile
import time
from fastapi.testclient import TestClient

tmp_db = os.path.join(tempfile.gettempdir(), "test_kipps_pulse_v2.db")
if os.path.exists(tmp_db):
    os.remove(tmp_db)
os.environ["DATABASE_PATH"] = tmp_db
os.environ["KIPPS_MODE"] = "sandbox"
os.environ["KIPPS_WEBHOOK_SECRET"] = "test-secret-123"

from main import app  # noqa: E402
from evaluator import detect_language, evaluate_message  # noqa: E402
from security import SlidingWindowRateLimiter, sign_payload, verify_signature  # noqa: E402

client = TestClient(app)


def test_health_and_request_id_headers():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.headers.get("X-Request-Id", "").startswith("req_")
    assert int(res.headers.get("X-Response-Time-Ms", "0")) >= 1
    body = res.json()
    assert body["version"] == "2.1.0"
    assert body["circuit_state"] == "sandbox"


def test_language_detection():
    assert detect_language("Where is my order #4821?") == "en"
    assert detect_language("Bhai mera order kab aaya hai?") == "hinglish"
    assert detect_language("मुझे तुरंत रिफंड चाहिए") == "hi"


def test_hmac_signature_valid_invalid_and_replay():
    raw = json.dumps({"phone": "+919900001000", "message": "hello"}).encode()
    valid_sig = sign_payload(raw, "test-secret-123")
    ok, _ = verify_signature(raw, valid_sig, "test-secret-123")
    assert ok is True

    bad_ok, reason = verify_signature(raw, valid_sig, "wrong-secret")
    assert bad_ok is False
    assert "Invalid" in reason

    old_sig = sign_payload(raw, "test-secret-123", timestamp=int(time.time()) - 900)
    replay_ok, replay_reason = verify_signature(raw, old_sig, "test-secret-123", tolerance_seconds=300)
    assert replay_ok is False
    assert "replay" in replay_reason.lower()


def test_webhook_rejects_bad_hmac_header():
    payload = {"phone": "+919900001001", "name": "Test", "message": "Where is my order?", "track": "support"}
    res = client.post(
        "/api/webhook/whatsapp",
        json=payload,
        headers={"X-Kipps-Signature": "t=1700000000,v1=deadbeef"},
    )
    assert res.status_code == 401


def test_webhook_accepts_valid_hmac_and_dedupes():
    payload = {
        "phone": "+919900001111",
        "name": "Rohan",
        "message": "Where is my order #4821?",
        "track": "support",
        "event_id": "evt_201",
    }
    raw = json.dumps(payload).encode()
    sig = sign_payload(raw, "test-secret-123")

    r1 = client.post(
        "/api/webhook/whatsapp",
        content=raw,
        headers={"Content-Type": "application/json", "X-Kipps-Signature": sig},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["duplicate"] is False
    assert d1["run"]["decision"] == "auto_resolved"
    assert d1["run"]["language"] == "en"
    assert d1["request_id"].startswith("req_")

    r2 = client.post(
        "/api/webhook/whatsapp",
        content=raw,
        headers={"Content-Type": "application/json", "X-Kipps-Signature": sig},
    )
    assert r2.status_code == 200
    assert r2.json()["duplicate"] is True


def test_hindi_refund_escalation_approval_and_followup_sync():
    payload = {
        "phone": "+919900002222",
        "name": "प्रिया",
        "message": "मेरे अकाउंट से दो बार पैसे कट गए, तुरंत रिफंड चाहिए!",
        "track": "support",
        "event_id": "evt_202",
    }
    r1 = client.post("/api/webhook/whatsapp", json=payload)
    assert r1.status_code == 200
    run = r1.json()["run"]
    assert run["decision"] == "escalated"
    assert run["language"] == "hi"
    assert run["approval_status"] == "pending"

    r_app = client.post(
        f"/api/runs/{run['id']}/approval",
        json={"action": "approve", "reply_text": "आपका रिफंड शुरू कर दिया गया है।"},
    )
    assert r_app.status_code == 200
    assert r_app.json()["run"]["approval_status"] == "approve"

    r_fu = client.post(f"/api/runs/{run['id']}/followup")
    assert r_fu.status_code == 200
    fu_run = r_fu.json()["run"]
    assert fu_run["followup_status"] == "sent"
    fu_steps = [s for s in fu_run["trace"] if s["step"] == "FOLLOW_UP"]
    assert all(s["status"] == "completed" for s in fu_steps)


def test_enterprise_quote_sales_escalation_en_and_hi():
    ev_en = evaluate_message("Need enterprise pricing for 100 seats with SLA", track="sales")
    assert ev_en.needs_handoff is True
    assert ev_en.intent == "enterprise_quote"

    ev_hi = evaluate_message("हमें 100 सीटों के लिए कस्टम एंटरप्राइज़ प्लान चाहिए", track="sales")
    assert ev_hi.needs_handoff is True
    assert ev_hi.language == "hi"


def test_rate_limiter_enforces_429_window():
    rl = SlidingWindowRateLimiter(max_requests=2, window_seconds=60)
    assert rl.allow("k1")[0] is True
    assert rl.allow("k1")[0] is True
    allowed, retry_after = rl.allow("k1")
    assert allowed is False
    assert retry_after >= 1


def test_audit_ledger_and_metrics_endpoints():
    m = client.get("/api/metrics")
    assert m.status_code == 200
    metrics = m.json()["metrics"]
    assert metrics["total_runs"] >= 2
    assert metrics["audit_event_count"] >= 3
    assert "p50_latency_ms" in metrics
    assert "p95_latency_ms" in metrics

    a = client.get("/api/audit?limit=10")
    assert a.status_code == 200
    assert len(a.json()["events"]) >= 3


def test_dlq_endpoint_clean():
    res = client.get("/api/dlq")
    assert res.status_code == 200
    assert res.json()["items"] == []


def test_api_health_wal_and_security_headers():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["version"] == "2.1.0"
    assert data["db_journal_mode"] == "wal"
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"
    assert res.headers.get("Cache-Control") == "no-store"


def test_dlq_replay_closed_loop():
    import main

    main.store.push_dlq(
        target="kipps_whatsapp_send",
        phone="+919899900001",
        payload={"text": "Retry delivery test"},
        error="simulated upstream 503",
        attempts=3,
    )
    items = client.get("/api/dlq").json()["items"]
    assert len(items) == 1
    item_id = items[0]["id"]

    replay = client.post(f"/api/dlq/{item_id}/replay")
    assert replay.status_code == 200
    assert replay.json()["replayed"] is True
    assert client.get("/api/dlq").json()["items"] == []


def test_circuit_breaker_open_and_half_open():
    from kipps_client import KippsClient

    kc = KippsClient(cooldown_seconds=0.05)
    kc.mode = "live"
    kc.api_token = "tok_test"
    kc.org_id = "org_test"
    assert kc.circuit_state == "healthy"

    kc.consecutive_failures = 3
    kc._opened_at = time.monotonic()
    assert kc.circuit_state == "open"

    time.sleep(0.06)
    assert kc.circuit_state == "half_open"
