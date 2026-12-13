<div align="center">

# ⚡ KippsPulse

### Multilingual Dual-Channel AI Workflow Engine for Kipps.AI

**Save Contacts to Kipps CMS · Score Intent & Risk · Gate High-Risk Disputes · Close the WhatsApp Follow-Up Loop**

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-v2.1-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=061B31)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SQLite WAL](https://img.shields.io/badge/SQLite-WAL_+_5_Indexes-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org)
[![Tests](https://img.shields.io/badge/Pytest-13%2F13_Passing-10B981?style=for-the-badge&logo=pytest&logoColor=white)](backend/test_workflow.py)
[![Latency](https://img.shields.io/badge/p50_Latency-1.67ms-533AFD?style=for-the-badge)](#performance--reliability-benchmarks)
[![License](https://img.shields.io/badge/License-MIT-061B31?style=for-the-badge)](LICENSE)

<br />

> **Built originally for the Kipps.AI 2026 Agentic AI Hackathon (Season 2)**  
> **Dual-Channel Compliance:** Kipps CMS Contacts (`POST /api/v1/contacts/contacts/`) + Kipps WhatsApp Agent (`POST /integrations/whatsapp-agent/`)  
> **5 Automated Steps:** `INGEST & DEDUPE → EVALUATE → SAVE_CMS → ACTION_GATE → FOLLOW_UP`  
> **Indian Language Native:** Pure **English** & **हिंदी (Devanagari)** UI + EN / हिंदी / Hinglish message engine

<br />

<img src="docs/screenshots/01-hero.png" alt="KippsPulse Hero and Ecosystem Overview" width="100%" />

</div>

---

## 🎯 Problem Statement

Modern WhatsApp support and sales teams face three critical failure modes when deploying autonomous AI agents:

1. **Unbounded Hallucinations on High-Risk Disputes:** Naive bots blindly promise refunds, discounts, or enterprise SLAs on sensitive billing complaints instead of pausing for human sign-off.
2. **Broken CRM / CMS Sync:** Customer messages on WhatsApp often never reach the organization's CMS with structured intent tags, sentiment, and escalation status, forcing operators to ask repeat questions.
3. **Webhook Retries & Language Fragmentation:** Duplicate WhatsApp webhook deliveries trigger double-replies, while Indian customers seamlessly switch between English, Devanagari Hindi, and Hinglish.

**KippsPulse** solves all three with a deterministic, confidence-gated 5-step dual-channel pipeline built directly for **Kipps.AI**.

---

## 📸 Live Product Showcase

### 1. Interactive 2-Pane Live Studio: Auto-Resolve & P1 Human Escalation

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/04-studio-trace.png" alt="Live Studio Execution Trace" width="100%" />
      <p align="center"><sub><b>Order Status Auto-Resolve:</b> 5-step connected execution trace, 89% confidence score, 22ms latency, and instant Kipps CMS contact sync.</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/05-studio-escalation.png" alt="Live Studio P1 Human Handoff Drawer" width="100%" />
      <p align="center"><sub><b>Refund Dispute P1 Gate:</b> Auto-switches to Kipps CMS & Actions with editable human handoff reply, CMS tags, and closed-loop follow-up.</sub></p>
    </td>
  </tr>
</table>

### 2. Modular Architecture, Radiant Horizon Scale & Pure Hindi Mode

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/02-bento.png" alt="Modular Architecture Bento Grid" width="100%" />
      <p align="center"><sub><b>Modular Bento Grid:</b> Interactive click-to-inspect architecture cards detailing dual-channel CMS sync and confidence routing.</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/03-sunburst-bloom.png" alt="Radiant Horizon Sunburst Bloom" width="100%" />
      <p align="center"><sub><b>Global Scale Visualizer:</b> Real-time 60fps 280-filament horizon sunburst with interactive stat tabs and Sunrise/Night toggle.</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="docs/screenshots/06-hindi-mode.png" alt="Pure Hindi Language Mode" width="100%" />
      <p align="center"><sub><b>Zero-Mix Pure Hindi (हिंदी) Mode:</b> One-click navbar language switcher translating the entire experience, presets, and Live Studio into clean Devanagari Hindi.</sub></p>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture

### 1. End-to-End Dual-Channel Orchestration

```mermaid
flowchart TB
    subgraph Channels["Inbound & Outbound Channels"]
        U["WhatsApp Customer<br/>(English · हिंदी · Hinglish)"]
        WA["Kipps.AI WhatsApp Agent<br/>POST /integrations/whatsapp-agent/"]
    end

    subgraph Edge["01. Security & Ingestion Layer (FastAPI v2.1)"]
        RL["Sliding-Window Rate Limiter<br/>(HTTP 429 Protection)"]
        HMAC["HMAC-SHA256 Verifier<br/>(t=ts, v1=sig · 5-min Replay Window)"]
        DEDUPE["SHA-256 Idempotency Guard<br/>(Zero Duplicate Runs / Replies)"]
    end

    subgraph Brain["02. Hybrid Evaluation & Policy Gate"]
        LLM["Gemini 2.0 Flash / GPT-4o-mini<br/>Structured JSON Evaluator"]
        POL["Deterministic Policy Fallback<br/>(Zero-Crash · EN / HI / Hinglish)"]
        GATE{"Confidence >= 0.78<br/>& Low Risk?"}
    end

    subgraph Sync["03-05. Dual-Channel Persistence & Resilience"]
        CB["Persistent HTTP Pool +<br/>3-State Circuit Breaker"]
        CMS["Kipps.AI CMS Contacts API<br/>POST /api/v1/contacts/contacts/"]
        DB[("SQLite WAL + 5 Indexes<br/>contacts · runs · audit · dlq")]
        DLQ["Dead-Letter Queue +<br/>1-Click Replay Endpoint"]
        SSE["Server-Sent Events<br/>GET /api/events/stream"]
    end

    subgraph Actions["Resolution & Follow-Up Loop"]
        AUTO["Auto-Resolve & Localized Reply"]
        HITL["P1 Human Handoff Drawer<br/>(Edit, Approve & Dispatch)"]
        FU["Closed-Loop Follow-Up Nudge"]
    end

    U --> WA
    WA -->|"POST /api/webhook/whatsapp"| RL --> HMAC --> DEDUPE
    DEDUPE --> LLM
    LLM -.->|"No API key / fallback"| POL
    LLM --> GATE
    POL --> GATE

    GATE -->|"03. Upsert Contact + Tags"| CB --> CMS
    CB -.->|"After 3 jittered retries"| DLQ
    GATE -->|"Yes (Safe)"| AUTO
    GATE -->|"No (Dispute / Repeat / Enterprise)"| HITL

    AUTO --> FU --> WA
    HITL --> FU
    AUTO --> DB
    HITL --> DB
    FU --> DB
    DB --> SSE
```

### 2. High-Risk Escalation & Human-in-the-Loop Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Customer as WhatsApp Customer
    participant API as KippsPulse FastAPI
    participant Eval as Hybrid Evaluator
    participant CMS as Kipps.AI CMS
    participant UI as Live Studio (Operator)

    Customer->>API: "My card was double charged for order #4821. I need an immediate refund!"
    API->>API: Verify HMAC-SHA256 + Rate Limit + SHA-256 Idempotency
    API->>Eval: Score intent, risk, sentiment, language
    Eval-->>API: lang=en, intent=refund_or_dispute, confidence=0.48, needs_handoff=true
    API->>CMS: POST /api/v1/contacts/contacts/ (status=escalated, tags=[priority-p1, needs-human])
    CMS-->>API: Contact synced (200 OK)
    API-->>Customer: Safe priority acknowledgement (no hallucinated promise)
    API-->>UI: Emit SSE event + open P1 Human Handoff Packet
    UI->>API: POST /api/runs/{id}/approval (approve / edit_and_send)
    API-->>Customer: Dispatch verified human reply via Kipps WhatsApp Agent
    API->>CMS: Update contact status=resolved, tag=#human-resolved
    UI->>API: POST /api/runs/{id}/followup
    API-->>Customer: Send closed-loop CSAT / status follow-up nudge
```

### 3. Upstream Resilience: 3-State Circuit Breaker & DLQ Recovery

```mermaid
stateDiagram-v2
    [*] --> Healthy
    Healthy --> Healthy: 2xx Response (failures = 0)
    Healthy --> Retrying: 429 / 5xx / Timeout
    Retrying --> Healthy: Retry succeeds (jittered backoff)
    Retrying --> Open: 3 consecutive failures (push to DLQ)
    Open --> Open: Fail fast during 30s cooldown
    Open --> HalfOpen: Cooldown elapsed (30s)
    HalfOpen --> Healthy: Probe request succeeds
    HalfOpen --> Open: Probe fails (reset cooldown)
```

---

## 📊 Performance & Reliability Benchmarks

Measured live against the running FastAPI v2.1 backend (`uvicorn` on `127.0.0.1:8000` with SQLite WAL mode and 5 B-Tree indexes):

| Metric | Measured Result | Implementation Detail |
| :--- | :--- | :--- |
| **`/api/overview` p50 Latency** | **`1.67 ms`** | 50-request live burst, SQLite WAL + 16 MB page cache |
| **`/api/overview` p95 Latency** | **`3.75 ms`** | B-Tree indexes on `conversations`, `runs`, `audit_events`, `dlq` |
| **`/api/overview` Max Latency** | **`5.52 ms`** | Zero lock contention under `busy_timeout=5000` |
| **Automated Test Suite** | **`13/13 PASSED` (`0.44s`)** | End-to-end pytest coverage across security, routing, Hindi, DLQ, circuit breaker |
| **Webhook Security** | **HMAC-SHA256 + 429** | Constant-time `hmac.compare_digest`, 5-min replay window, sliding-window limiter |
| **HTTP Hardening** | **GZip + Security Headers** | `X-Request-Id`, `X-Response-Time-Ms`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` |

---

## ✅ Kipps.AI 2026 Season 2 Compliance Matrix

| Hackathon Requirement | Status | Implementation in KippsPulse |
| :--- | :---: | :--- |
| **Dual-Channel Mandatory** | ✅ | Live adapter for **Kipps CMS Contacts** (`/api/v1/contacts/contacts/`) + **Kipps WhatsApp Agent** (`/integrations/whatsapp-agent/`) with full local sandbox mirror |
| **3+ Automated Workflow Steps** | ✅ | **5 automated steps:** `01 Ingest & Dedupe` → `02 Evaluate` → `03 Save to Kipps CMS` → `04 Decision Gate` → `05 Closed-Loop Follow-Up` |
| **Indian Language Bonus** | ✅ | Native **English**, **हिंदी (Devanagari)**, and **Hinglish** intent/reply engine + zero-mix pure `English ↔ हिंदी` UI switcher |
| **Safety & Observability** | ✅ | Confidence-gated P1 human approval drawer, SHA-256 webhook deduplication, immutable audit ledger, SSE telemetry, and DLQ replay |
| **100% Original Codebase** | ✅ | Built from scratch specifically for Kipps.AI Season 2 |

---

## 🔌 REST & Real-Time API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Runtime mode (`sandbox`/`live`), version (`2.1.0`), SQLite `wal` status, circuit-breaker state |
| `POST` | `/api/webhook/whatsapp` | Full 5-step dual-channel pipeline (rate limit, HMAC check, SHA-256 dedupe, CMS upsert, WhatsApp dispatch) |
| `POST` | `/api/runs/{run_id}/approval` | Human-in-the-loop P1 approval (`approve` / `edit_and_send` / `dismiss`) and CMS status update |
| `POST` | `/api/runs/{run_id}/followup` | Dispatch localized WhatsApp follow-up nudge and mark trace step complete |
| `GET` | `/api/overview` | Aggregated stats, latency metrics, contacts, runs, and conversation threads |
| `GET` | `/api/metrics` | Real-time `p50`/`p95` latency, auto-resolve rate, escalation rate, and language distribution |
| `GET` | `/api/audit` | Immutable step-by-step security and workflow audit ledger |
| `GET` | `/api/dlq` | Inspect failed upstream Kipps API deliveries captured in the Dead-Letter Queue |
| `POST` | `/api/dlq/{item_id}/replay` | 1-click replay of a failed DLQ delivery back to Kipps CMS or WhatsApp Agent |
| `POST` | `/api/security/sign` | Generate a valid `X-Kipps-Signature` (`t=<ts>,v1=<hmac>`) header for local webhook testing |
| `GET` | `/api/events/stream` | Real-time Server-Sent Events (SSE) stream of workflow state transitions |

---

## 📂 Repository Structure

```text
kipps-pulse/
├── backend/
│   ├── main.py              # FastAPI v2.1 app, middleware, 11 REST/SSE endpoints, lifespan
│   ├── evaluator.py         # Deterministic EN / HI / Hinglish intent, risk & confidence engine
│   ├── llm_engine.py        # Optional Gemini 2.0 Flash / OpenAI GPT-4o-mini JSON evaluator
│   ├── kipps_client.py      # Persistent httpx pool, jittered retries, 3-state circuit breaker
│   ├── security.py          # HMAC-SHA256 signing/replay window, sliding-window rate limiter
│   ├── store.py             # SQLite WAL persistence, 5 B-Tree indexes, audit ledger, DLQ
│   ├── test_workflow.py     # 13 automated pytest end-to-end & resilience tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main layout, dropdown navigation, pure EN/HI language switcher
│   │   ├── i18n.js          # Strictly separated English & pure Hindi dictionaries
│   │   ├── index.css        # Architectural 4-column rail grid & elevation utilities
│   │   └── components/
│   │       ├── HeroSilkCanvas.jsx       # 60fps volumetric 3D silk ribbons + cursor flower
│   │       ├── HoloCard.jsx             # 3D perspective tilt + holographic sheen
│   │       ├── BentoGrid.jsx            # Modular feature cards + click-to-inspect modal
│   │       ├── UseCasesSection.jsx      # Dark spotlight banner + 4-tab industry proof strip
│   │       ├── BloomingGlobeSection.jsx # 280-filament radiant horizon sunburst + Sunrise/Night
│   │       ├── LiveStudio.jsx           # 2-pane interactive WhatsApp + Trace/CMS workspace
│   │       ├── DevInfraSection.jsx      # Dark API topology, code tabs & collapsible rules
│   │       └── FiberWaveCanvas.jsx      # Animated luminous wave canvas
│   └── package.json
├── docs/screenshots/        # Verified high-resolution application screenshots
├── DEMO_SCRIPT.md           # Timed 3.5-minute demo walkthrough & submission guide
├── .env.example             # Environment template for sandbox & live Kipps.AI modes
└── LICENSE                  # MIT License
```

---

## 🚀 Quickstart (Run Locally in 2 Commands)

### 1. Start the Backend (`FastAPI` on `:8000`)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example ../.env
uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend (`React 19 + Vite 6` on `:5173`)
```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** to explore the full product experience, trigger live scenarios in the **2-Pane Studio**, or switch the top-right language dropdown to **हिंदी**.

---

## 🔑 Switching to Live `backend.kipps.ai` Mode

Update `.env` with your Kipps.AI credentials (no code changes required):

```env
KIPPS_MODE=live
KIPPS_BASE_URL=https://backend.kipps.ai
KIPPS_API_TOKEN=<generated from https://app.kipps.ai/developers>
KIPPS_ORG_ID=<your organization uuid>
KIPPS_WHATSAPP_AGENT_ID=<your active WhatsApp agent id>

# Optional: enable live LLM scoring (deterministic fallback works with zero API keys)
GEMINI_API_KEY=<optional>
OPENAI_API_KEY=<optional>

# Optional: enforce HMAC-SHA256 signature verification on every webhook
KIPPS_ENFORCE_SIGNATURE=true
KIPPS_WEBHOOK_SECRET=<your-webhook-secret>
```

---

## 🧪 Running Automated Tests

```bash
cd backend
.venv/bin/pytest -v test_workflow.py
```

Covers health & WAL headers, EN/HI/Hinglish detection, HMAC signing/replay protection, SHA-256 webhook deduplication, Hindi refund P1 escalation + approval override, closed-loop follow-up dispatch, enterprise sales routing, 429 sliding-window rate limiting, immutable audit ledger, metrics telemetry, DLQ closed-loop replay, and 3-state circuit breaker transitions.

---

## 👨‍💻 Author & Contact

**Aarush Bharti**  
Indian Institute of Information Technology (IIIT) Bhopal  

[![GitHub](https://img.shields.io/badge/GitHub-Aarush--bigO-181717?style=flat-square&logo=github)](https://github.com/Aarush-bigO)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aarush_Bharti-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/aarush-bharti-667a43324/)
[![Email](https://img.shields.io/badge/Email-aarushbharti2005%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:aarushbharti2005@gmail.com)

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for full details.
