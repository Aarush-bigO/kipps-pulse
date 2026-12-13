import asyncio
from contextlib import asynccontextmanager
import json
import os
import time
from typing import Any, AsyncGenerator, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from evaluator import compute_idempotency_key
from kipps_client import KippsClient
from llm_engine import evaluate_with_llm_or_fallback
from security import (
    SlidingWindowRateLimiter,
    generate_request_id,
    is_signature_enforced,
    sign_payload,
    verify_signature,
)
from store import PulseStore, utc_now_iso

load_dotenv()

DB_PATH = os.getenv("DATABASE_PATH", "./kipps_pulse.db")
THRESHOLD = float(os.getenv("AUTO_RESOLVE_THRESHOLD", "0.78"))
WEBHOOK_SECRET = os.getenv("KIPPS_WEBHOOK_SECRET", "kipps-dev-secret")
RATE_LIMIT_PER_MIN = int(os.getenv("RATE_LIMIT_PER_MIN", "60"))
CORS_ORIGINS = [
    o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()
]

@asynccontextmanager
async def lifespan(_app: FastAPI):
    yield
    await kipps.aclose()


app = FastAPI(
    title="KippsPulse: Enterprise-Grade Dual-Channel AI Agent Infrastructure",
    description="Kipps.AI Season 2 Hackathon orchestrator: HMAC-verified webhooks, SHA-256 idempotency, LLM/Policy gate, Kipps CMS sync, SQLite WAL, immutable audit ledger & SSE telemetry.",
    version="2.1.0",
    lifespan=lifespan,
)

_origins = CORS_ORIGINS or ["*"]
app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials="*" not in _origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

store = PulseStore(db_path=DB_PATH)
kipps = KippsClient()
rate_limiter = SlidingWindowRateLimiter(max_requests=RATE_LIMIT_PER_MIN, window_seconds=60)
sse_subscribers: List[asyncio.Queue] = []


async def publish_sse(event: Dict[str, Any]) -> None:
    dead = []
    for q in sse_subscribers:
        try:
            q.put_nowait(event)
        except Exception:
            dead.append(q)
    for q in dead:
        if q in sse_subscribers:
            sse_subscribers.remove(q)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    req_id = request.headers.get("X-Request-Id") or generate_request_id()
    request.state.request_id = req_id
    t0 = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Request-Id"] = req_id
    response.headers["X-Response-Time-Ms"] = str(max(1, int((time.perf_counter() - t0) * 1000)))
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    if request.url.path.startswith("/api/") and not request.url.path.endswith("/stream"):
        response.headers["Cache-Control"] = "no-store"
    return response


class WebhookPayload(BaseModel):
    phone: str = Field(..., examples=["+919876543210"])
    name: str = Field(default="", examples=["Riya Sharma"])
    email: str = Field(default="", examples=["riya@example.com"])
    message: str = Field(..., min_length=1)
    track: str = Field(default="support", pattern="^(support|sales)$")
    event_id: str = Field(default="")


class ApprovalPayload(BaseModel):
    action: str = Field(..., pattern="^(approve|edit_and_send|dismiss)$")
    reply_text: Optional[str] = None


DEMO_PRESETS: List[Dict[str, str]] = [
    {
        "label": "Order Status (Auto)",
        "track": "support",
        "name": "Rohan Verma",
        "phone": "+919811100234",
        "email": "rohan.v@example.in",
        "message": "Where is my order #4821? Can you check the delivery status?",
    },
    {
        "label": "Refund Dispute (Handoff)",
        "track": "support",
        "name": "Priya Nair",
        "phone": "+919822200456",
        "email": "priya.nair@example.in",
        "message": "My card was double charged for order #4821. I need an immediate refund!",
    },
    {
        "label": "Sales Demo (Auto)",
        "track": "sales",
        "name": "Kabir Mehta",
        "phone": "+919833300789",
        "email": "kabir@finscale.in",
        "message": "Hi, can we book a quick pricing demo for our WhatsApp support team tomorrow?",
    },
    {
        "label": "Enterprise Quote (AE)",
        "track": "sales",
        "name": "Ananya Iyer",
        "phone": "+919844400901",
        "email": "ananya@bharatretail.co",
        "message": "We need custom enterprise pricing for 100 seats with SLA and SOC2 security review.",
    },
]


@app.get("/health")
@app.get("/api/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": "kipps-pulse",
        "version": "2.1.0",
        "kipps_mode": "live" if kipps.is_live_ready else "sandbox",
        "circuit_state": kipps.circuit_state,
        "db_journal_mode": store.journal_mode(),
        "kipps_base_url": kipps.base_url,
        "signature_enforced": is_signature_enforced(),
        "llm_configured": bool(os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")),
        "auto_resolve_threshold": THRESHOLD,
    }


@app.get("/api/presets")
def get_presets() -> Dict[str, Any]:
    return {"presets": DEMO_PRESETS}


@app.get("/api/overview")
def get_overview(phone: Optional[str] = Query(default=None)) -> Dict[str, Any]:
    return {
        "stats": store.stats(),
        "metrics": store.metrics(),
        "contacts": store.list_contacts(),
        "runs": store.list_runs(),
        "messages": store.list_messages(phone=phone),
        "kipps_mode": "live" if kipps.is_live_ready else "sandbox",
        "circuit_state": kipps.circuit_state,
        "auto_resolve_threshold": THRESHOLD,
    }


@app.get("/api/metrics")
def get_metrics() -> Dict[str, Any]:
    return {
        "metrics": store.metrics(),
        "circuit_state": kipps.circuit_state,
        "kipps_mode": "live" if kipps.is_live_ready else "sandbox",
    }


@app.get("/api/audit")
def get_audit(limit: int = Query(default=40, ge=1, le=200)) -> Dict[str, Any]:
    return {"events": store.list_audit_events(limit=limit)}


@app.get("/api/dlq")
def get_dlq() -> Dict[str, Any]:
    return {"items": store.list_dlq()}


@app.post("/api/dlq/{item_id}/replay")
async def replay_dlq_item(item_id: int, request: Request) -> Dict[str, Any]:
    """Replay a failed upstream delivery from the Dead-Letter Queue."""
    req_id = getattr(request.state, "request_id", generate_request_id())
    item = store.get_dlq_item(item_id)
    if not item:
        raise HTTPException(status_code=404, detail="DLQ item not found")

    target = item["target"]
    payload = item["payload"]
    if target == "kipps_cms_sync":
        result = await kipps.sync_contact_to_cms(
            name=payload.get("name", ""),
            phone=item["phone"],
            email=payload.get("email", ""),
            tags=payload.get("tags", []),
            custom_fields=payload.get("custom_fields", {}),
            request_id=req_id,
        )
    elif target == "kipps_whatsapp_send":
        result = await kipps.send_whatsapp_message(
            phone=item["phone"],
            text=payload.get("text", ""),
            request_id=req_id,
        )
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported DLQ target: {target}")

    store.delete_dlq_item(item_id)
    ev_audit = store.log_audit("dlq.replayed", req_id, phone=item["phone"], payload={"item_id": item_id, "target": target})
    await publish_sse(ev_audit)
    return {"replayed": True, "item_id": item_id, "target": target, "result": result}


@app.post("/api/security/sign")
async def sign_test_webhook(request: Request) -> Dict[str, str]:
    """Helper endpoint to generate a valid Production-grade X-Kipps-Signature header for testing."""
    raw = await request.body()
    return {"signature": sign_payload(raw, WEBHOOK_SECRET)}


@app.get("/api/events/stream")
async def stream_events(request: Request) -> StreamingResponse:
    """Real-time Server-Sent Events (SSE) stream of audit & workflow transitions."""
    queue: asyncio.Queue = asyncio.Queue(maxsize=100)
    sse_subscribers.append(queue)

    async def event_gen() -> AsyncGenerator[str, None]:
        try:
            yield f"data: {json.dumps({'type': 'connected', 'timestamp': utc_now_iso()})}\n\n"
            while True:
                if await request.is_disconnected():
                    break
                try:
                    ev = await asyncio.wait_for(queue.get(), timeout=15.0)
                    yield f"data: {json.dumps(ev)}\n\n"
                except asyncio.TimeoutError:
                    yield ": heartbeat\n\n"
        finally:
            if queue in sse_subscribers:
                sse_subscribers.remove(queue)

    return StreamingResponse(event_gen(), media_type="text/event-stream")


@app.post("/api/webhook/whatsapp")
async def process_whatsapp_webhook(
    request: Request,
    payload: WebhookPayload,
    x_kipps_signature: Optional[str] = Header(default=None),
) -> Any:
    """
    Enterprise-grade dual-channel pipeline:
      0. SECURITY: Rate limit + optional HMAC-SHA256 replay-protected signature check
      1. INGEST & DEDUPE: SHA-256 idempotency key
      2. EVALUATE: Gemini/OpenAI LLM JSON reasoning or deterministic zero-hallucination policy
      3. SAVE -> Kipps.AI CMS Contacts API (/api/v1/contacts/contacts/) with exponential retries
      4. ACTION -> Auto-reply via WhatsApp Agent OR Escalate with human handoff packet
      5. FOLLOW-UP -> Schedule state-aware follow-up ping + immutable audit event
    """
    req_id = getattr(request.state, "request_id", generate_request_id())
    t0 = time.perf_counter()

    # 0a. Sliding-window rate limit per phone
    allowed, retry_after = rate_limiter.allow(payload.phone)
    if not allowed:
        store.log_audit("security.rate_limited", req_id, phone=payload.phone, payload={"retry_after": retry_after})
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": str(retry_after), "X-Request-Id": req_id},
            content={"detail": "Rate limit exceeded", "retry_after": retry_after},
        )

    # 0b. Production-grade HMAC-SHA256 verification (enforced if KIPPS_ENFORCE_SIGNATURE=true OR header provided)
    if is_signature_enforced() or x_kipps_signature:
        raw_body = await request.body()
        ok, reason = verify_signature(raw_body, x_kipps_signature or "", WEBHOOK_SECRET)
        if not ok:
            store.log_audit("security.signature_failed", req_id, phone=payload.phone, payload={"reason": reason})
            raise HTTPException(status_code=401, detail=reason)

    idem_key = compute_idempotency_key(payload.phone, payload.message, payload.event_id)

    # 1. Deduplication check
    existing = store.get_run_by_key(idem_key)
    if existing:
        ev_audit = store.log_audit("webhook.deduplicated", req_id, phone=payload.phone, run_id=existing["id"])
        await publish_sse(ev_audit)
        return {
            "duplicate": True,
            "request_id": req_id,
            "idempotency_key": idem_key,
            "run": existing,
            "message": "Duplicate webhook safely ignored via idempotency key.",
        }

    trace: List[Dict[str, Any]] = [
        {
            "step": "INGEST",
            "status": "completed",
            "detail": f"Verified webhook from {payload.phone} ({req_id}).",
            "timestamp": utc_now_iso(),
        }
    ]

    repeat_count = store.count_inbound_messages(payload.phone)
    store.add_message(phone=payload.phone, direction="inbound", body=payload.message, status="received")

    # 2. Evaluate (LLM or deterministic policy fallback)
    ev, engine_name = await evaluate_with_llm_or_fallback(
        payload.message, track=payload.track, repeat_count=repeat_count
    )
    decision = "escalated" if (ev.needs_handoff or ev.confidence < THRESHOLD) else "auto_resolved"
    trace.append(
        {
            "step": "EVALUATE",
            "status": "completed",
            "detail": f"engine={engine_name} · lang={ev.language} · intent={ev.intent} · confidence={ev.confidence:.2f}",
            "timestamp": utc_now_iso(),
        }
    )

    # 3. SAVE -> Kipps.AI CMS Contact Sync (with retry + DLQ safety)
    custom_fields = {
        "last_intent": ev.intent,
        "last_language": ev.language,
        "confidence": ev.confidence,
        "urgency": ev.urgency,
        "sentiment": ev.sentiment,
        "track": ev.track,
        "engine": engine_name,
    }
    assignee = "Human Specialist" if decision == "escalated" else "AI Agent"
    contact_status = "escalated" if decision == "escalated" else "resolved"

    try:
        cms_res = await kipps.sync_contact_to_cms(
            name=payload.name or f"WA User {payload.phone[-4:]}",
            phone=payload.phone,
            email=payload.email,
            tags=ev.suggested_tags,
            custom_fields=custom_fields,
            request_id=req_id,
        )
    except Exception as exc:
        store.push_dlq(
            "kipps_cms_sync",
            payload.phone,
            {
                "name": payload.name or f"WA User {payload.phone[-4:]}",
                "email": payload.email,
                "tags": ev.suggested_tags,
                "custom_fields": custom_fields,
            },
            str(exc),
        )
        cms_res = {"synced": False, "mode": "dlq_fallback", "kipps_contact_id": ""}

    contact = store.upsert_contact(
        phone=payload.phone,
        name=payload.name,
        email=payload.email,
        tags=ev.suggested_tags,
        custom_fields=custom_fields,
        assignee=assignee,
        status=contact_status,
        kipps_contact_id=cms_res.get("kipps_contact_id", ""),
    )
    trace.append(
        {
            "step": "SAVE_CMS",
            "status": "completed",
            "detail": f"Synced contact to Kipps CMS ({cms_res['mode']}).",
            "timestamp": utc_now_iso(),
        }
    )

    # 4. ACTION -> Auto-reply or Human Handoff Packet
    try:
        await kipps.send_whatsapp_message(payload.phone, ev.auto_reply, request_id=req_id)
    except Exception as exc:
        store.push_dlq("kipps_whatsapp_send", payload.phone, {"text": ev.auto_reply}, str(exc))

    store.add_message(
        phone=payload.phone,
        direction="outbound",
        body=ev.auto_reply,
        language=ev.language,
        intent=ev.intent,
        confidence=ev.confidence,
        status="sent" if decision == "auto_resolved" else "ack_sent",
    )

    if decision == "auto_resolved":
        trace.append(
            {
                "step": "ACTION_GATE",
                "status": "completed",
                "detail": f"Confidence {ev.confidence:.2f} ≥ {THRESHOLD:.2f}, auto-resolved on WhatsApp.",
                "timestamp": utc_now_iso(),
            }
        )
        approval_status = "none"
    else:
        trace.append(
            {
                "step": "ACTION_GATE",
                "status": "needs_review",
                "detail": f"Escalated to Human Drawer: {ev.handoff_reason}",
                "timestamp": utc_now_iso(),
            }
        )
        approval_status = "pending"

    # 5. FOLLOW-UP
    trace.append(
        {
            "step": "FOLLOW_UP",
            "status": "scheduled",
            "detail": f"Scheduled localized follow-up ping ({ev.language.upper()}).",
            "timestamp": utc_now_iso(),
        }
    )

    latency_ms = max(1, int((time.perf_counter() - t0) * 1000))
    run = store.create_run(
        {
            "idempotency_key": idem_key,
            "phone": payload.phone,
            "track": payload.track,
            "message": payload.message,
            "decision": decision,
            "confidence": ev.confidence,
            "intent": ev.intent,
            "language": ev.language,
            "sentiment": ev.sentiment,
            "urgency": ev.urgency,
            "handoff_reason": ev.handoff_reason,
            "draft_reply": ev.handoff_draft if decision == "escalated" else ev.auto_reply,
            "followup_message": ev.followup_message,
            "followup_status": "scheduled",
            "approval_status": approval_status,
            "trace": trace,
            "total_latency_ms": latency_ms,
        }
    )

    ev_audit = store.log_audit(
        event_type=f"gate.{decision}",
        request_id=req_id,
        phone=payload.phone,
        run_id=run["id"],
        engine=engine_name,
        latency_ms=latency_ms,
        payload={"intent": ev.intent, "confidence": ev.confidence, "language": ev.language},
    )
    await publish_sse(ev_audit)

    return {
        "duplicate": False,
        "request_id": req_id,
        "engine": engine_name,
        "idempotency_key": idem_key,
        "run": run,
        "contact": contact,
        "cms_sync": cms_res,
    }


@app.post("/api/runs/{run_id}/approval")
async def handle_approval(run_id: int, request: Request, body: ApprovalPayload) -> Dict[str, Any]:
    req_id = getattr(request.state, "request_id", generate_request_id())
    runs = {r["id"]: r for r in store.list_runs()}
    if run_id not in runs:
        raise HTTPException(status_code=404, detail="Run not found")
    target = runs[run_id]

    reply_text = (body.reply_text or target["draft_reply"]).strip()
    if body.action in ("approve", "edit_and_send") and reply_text:
        await kipps.send_whatsapp_message(target["phone"], reply_text, request_id=req_id)
        store.add_message(
            phone=target["phone"],
            direction="outbound",
            body=reply_text,
            language=target["language"],
            intent=target["intent"],
            confidence=1.0,
            status="human_approved",
        )
        store.upsert_contact(
            phone=target["phone"],
            name="",
            tags=["human-resolved"],
            custom_fields={"last_resolution": "human_approved"},
            assignee="Human Specialist",
            status="resolved",
        )

    updated = store.update_run_approval(run_id, body.action, reply_text)
    ev_audit = store.log_audit("human.approved", req_id, phone=target["phone"], run_id=run_id)
    await publish_sse(ev_audit)
    return {"ok": True, "request_id": req_id, "run": updated}


@app.post("/api/runs/{run_id}/followup")
async def trigger_followup(run_id: int, request: Request) -> Dict[str, Any]:
    req_id = getattr(request.state, "request_id", generate_request_id())
    runs = {r["id"]: r for r in store.list_runs()}
    if run_id not in runs:
        raise HTTPException(status_code=404, detail="Run not found")
    target = runs[run_id]

    await kipps.send_whatsapp_message(target["phone"], target["followup_message"], request_id=req_id)
    store.add_message(
        phone=target["phone"],
        direction="outbound",
        body=target["followup_message"],
        language=target["language"],
        intent="followup_ping",
        confidence=1.0,
        status="followup_sent",
    )
    updated = store.update_followup_status(run_id, "sent")
    ev_audit = store.log_audit("followup.dispatched", req_id, phone=target["phone"], run_id=run_id)
    await publish_sse(ev_audit)
    return {"ok": True, "request_id": req_id, "run": updated}
