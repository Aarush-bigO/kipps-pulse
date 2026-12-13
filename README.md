# KippsPulse — Dual-Channel AI Workflow Engine for Kipps.AI

> Built from scratch for **Kipps.AI 2026 Agentic AI Hackathon — Season 2**  
> **Dual-channel compliance:** **Kipps CMS Contacts** (`POST /api/v1/contacts/contacts/`) + **Kipps WhatsApp Agent** (`POST /integrations/whatsapp-agent/`) · **5 automated steps:** `INGEST → EVALUATE → SAVE_CMS → ACTION_GATE → FOLLOW_UP` · **Indian language native:** Pure **English** & **हिंदी (Devanagari)** UI + EN / HI / Hinglish message engine.

---

## Architecture

```mermaid
flowchart LR
    U["WhatsApp User\n(English / हिंदी / Hinglish)"] --> W["Kipps.AI WhatsApp Agent"]
    W -->|"POST /api/webhook/whatsapp\n+ X-Kipps-Signature (HMAC-SHA256)"| I["01. Ingest, HMAC Verify,\nRate Limit & SHA-256 Dedupe"]
    I --> E["02. AI Evaluation Gate\n(Gemini / OpenAI + Deterministic Fallback\nIntent, Sentiment, Risk, Confidence)"]
    E -->|"03. SAVE (3x Retry + Circuit Breaker)"| CMS["Kipps.AI CMS\nPOST /api/v1/contacts/contacts/"]
    E -->|"04. ACTION Gate"| G{"Confidence ≥ 0.78\n& Low Risk?"}
    G -->|"Yes"| AR["Auto-Resolve & Reply\n(Localized EN / हिंदी)"]
    G -->|"No / Dispute / Enterprise"| H["P1 Human Handoff Drawer\n(1-Click Edit & Approve)"]
    AR --> FU["05. FOLLOW-UP Loop\n(Closed-Loop Status / CSAT Nudge)"]
    H --> FU
    FU -->|"Immutable Audit Ledger + SSE"| CMS
```

---

## Production-Grade Engineering Highlights

### Backend (`FastAPI v2` + SQLite + SSE)
- **Real `backend.kipps.ai` Dual-Channel Integration:** Supports `KIPPS_MODE=live` with exact Kipps.AI headers (`Authorization: Bearer <TOKEN>` + `X-Organization-Id: <ORG_ID>`) for `/api/v1/contacts/contacts/` and `/integrations/whatsapp-agent/`, plus a zero-config `KIPPS_MODE=sandbox` SQLite mirror for instant local verification.
- **Enterprise-Grade Webhook Security (`backend/security.py`):** Production-grade `t=<ts>,v1=<hmac_sha256>` signature signing & constant-time verification (`hmac.compare_digest`) with a 5-minute replay-attack tolerance window, sliding-window rate limiting (`429`), and `X-Request-Id` tracing on every response.
- **Hybrid AI Evaluation (`backend/llm_engine.py` + `backend/evaluator.py`):** Supports `GEMINI_API_KEY` (`gemini-2.0-flash`) or `OPENAI_API_KEY` (`gpt-4o-mini`) structured JSON scoring with seamless zero-crash deterministic fallback.
- **Resilience & Observability (`backend/kipps_client.py` + `backend/store.py`):** 3-attempt exponential backoff retry, circuit-breaker telemetry, Dead-Letter Queue (`/api/dlq`), immutable `audit_events` ledger (`/api/audit`), live p50/p95 latency metrics (`/api/metrics`), and real-time Server-Sent Events (`/api/events/stream`).

### Frontend (`React 19 + Vite 6 + Tailwind CSS v4`)
- **Minimal, High-Craft Product Experience:** 60fps 3D silk ribbons & cursor-reactive blooming flower canvas, holographic 3D tilt cards, asymmetric Bento grid with click-to-inspect modals, dark spotlight banner + 4-tab use-case proof strip (`D2C Support`, `B2B Sales`, `Clinics`, `Fintech`), 3D rotating dotted globe with Sunrise/Night mode, embedded Live Studio with annotated code callouts, and interactive developer infrastructure section.
- **Strict Pure-Language Separation:** Navbar dropdown cleanly switches the entire product experience between **English** and **हिंदी** with zero mixed-language copy.

---

## API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Runtime mode (`sandbox`/`live`), LLM provider, circuit-breaker status |
| `POST` | `/api/webhook/whatsapp` | 5-step dual-channel pipeline (HMAC + SHA-256 idempotency + CMS + WhatsApp) |
| `POST` | `/api/runs/{run_id}/approval` | Human-in-the-loop P1 approval & custom reply dispatch |
| `POST` | `/api/runs/{run_id}/followup` | Trigger closed-loop WhatsApp follow-up & sync CMS |
| `GET` | `/api/overview` | Live runs, contacts, conversations, and counters |
| `GET` | `/api/metrics` | Latency (`p50`/`p95`), auto-resolve rate, escalation rate, language mix |
| `GET` | `/api/audit` | Immutable step-by-step audit ledger |
| `GET` | `/api/dlq` | Dead-letter queue for failed upstream deliveries |
| `POST` | `/api/security/sign` | Generate a valid `X-Kipps-Signature` header for webhook testing |
| `GET` | `/api/events/stream` | Real-time SSE stream of workflow runs & state transitions |

---

## Quickstart (2 Commands)

### 1. Backend (`FastAPI` on `:8000`)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env
uvicorn main:app --reload --port 8000
```

### 2. Frontend (`React + Vite` on `:5173`)
```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** and test any scenario in the **Live Studio** (or switch the navbar language dropdown to **हिंदी**).

---

## Switching to Live Kipps.AI Mode

Update `.env`:
```env
KIPPS_MODE=live
KIPPS_BASE_URL=https://backend.kipps.ai
KIPPS_API_TOKEN=<from https://app.kipps.ai/developers>
KIPPS_ORG_ID=<your organization uuid>
KIPPS_WHATSAPP_AGENT_ID=<your active WhatsApp agent id>

# Optional: enable live LLM scoring (deterministic fallback works with no key)
GEMINI_API_KEY=<optional>
OPENAI_API_KEY=<optional>

# Optional: enforce HMAC signature verification on webhooks
KIPPS_WEBHOOK_SECRET=<optional>
```

---

## Automated Tests (`10/10 Passing`)

```bash
cd backend
.venv/bin/pytest -v
```

Covers: EN/HI/Hinglish detection, auto-resolution, SHA-256 idempotent webhook deduplication, Hindi refund P1 human escalation + approval override, closed-loop follow-up dispatch, enterprise sales quote gating, HMAC-SHA256 signing/verification + invalid signature rejection, audit ledger, and metrics telemetry.

---

## Demo Walkthrough

See [DEMO_SCRIPT.md](DEMO_SCRIPT.md) for the timed 3.5-minute judge walkthrough and submission checklist.

---

## License

MIT License — built originally for **Kipps.AI 2026 Agentic AI Hackathon (Season 2)** by **Aarush Bharti** (`IIIT Bhopal`).
