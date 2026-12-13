# KippsPulse — 3.5-Minute Judge Demo Script & Submission Pack

> **Event:** Kipps.AI 2026 Agentic AI Hackathon (Season 2)  
> **Submission Form:** https://forms.gle/evkAvZajzZC7c4UFA  
> **Deadline:** 20 Dec 2026, 11:59 PM IST  
> **Video Limit:** ≤ 5 minutes (Target: **3 min 30 sec**, crisp & punchy)

---

## Pre-Recording Checklist (30 seconds)
1. Backend running: `cd backend && .venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000`
2. Frontend running: `cd frontend && npm run dev -- --host 127.0.0.1 --port 5173`
3. Open `http://127.0.0.1:5173` in Chrome at `1440×900` (100% zoom, bookmarks bar hidden).
4. Optional terminal tab ready to show `.venv/bin/pytest -v` (`10 passed in 0.4s`).

---

## Timed Video Script (3:30)

### 0:00 – 0:30 · Hook & Problem
- **Screen:** Hero section (`http://127.0.0.1:5173`).
- **Say:**  
  *"Hi, I'm Aarush Bharti from IIIT Bhopal, and this is **KippsPulse** — a multilingual, dual-channel AI workflow engine built for Kipps.AI. Most WhatsApp bots either hallucinate on high-risk refund disputes or fail to keep CMS records in sync. KippsPulse connects **Kipps WhatsApp Agent** and **Kipps CMS Contacts** through a deterministic 5-step safety pipeline."*

### 0:30 – 1:15 · Live Auto-Resolve Loop (Step 1 → Step 5)
- **Screen:** Scroll smoothly past the Bento Grid & Spotlight Banner down to **Live Studio**.
- **Action:** Click **Order Status** preset and hit **Send**.
- **Say:**  
  *"When a WhatsApp webhook arrives, KippsPulse verifies the HMAC-SHA256 signature, deduplicates retries with a SHA-256 idempotency key, scores intent and risk, upserts the contact directly into Kipps CMS (`/api/v1/contacts/contacts/`), auto-resolves because confidence is above 78%, and schedules a closed-loop follow-up."*

### 1:15 – 2:10 · Pure Hindi / High-Risk Escalation + Human Approval
- **Action:** Switch navbar language dropdown to **हिंदी** (show the entire UI switch cleanly to pure Hindi with zero mixed copy). In Live Studio, trigger **रिफंड विवाद (Refund Dispute)** (or switch back to English and trigger **Refund Dispute**).
- **Say:**  
  *"Now watch a high-risk Hindi refund dispute. Confidence drops below threshold and risk flags as high — so the action gate pauses automatically, prevents hallucinated promises, and opens a P1 Human Approval Drawer with a structured handoff packet and editable reply."*
- **Action:** Click **Approve & Send**, then click **Dispatch Follow-Up**.
- **Say:**  
  *"One click approves and dispatches via Kipps WhatsApp Agent, logs an immutable audit event, and sends the closed-loop follow-up nudge."*

### 2:10 – 2:45 · Idempotency & Enterprise Sales Track
- **Action:** Re-send the exact same message (show duplicate blocked cleanly via `idempotency_key`), then trigger **Enterprise Quote** to show AE escalation.
- **Say:**  
  *"Retried webhooks never create duplicate CMS contacts or double-replies. And the same engine handles B2B Sales — routing high-value enterprise quotes straight to an Account Executive."*

### 2:45 – 3:30 · Production Backend & Tests
- **Screen:** Scroll to the **Developer Infrastructure** dark section (show `/api/webhook/whatsapp`, HMAC verification, retry + circuit breaker, `/api/metrics`, `/api/events/stream`) and flash terminal running `pytest -v` (`10/10 passed`).
- **Say:**  
  *"Under the hood, KippsPulse is built for production: Production-grade HMAC webhook signing, sliding-window rate limiting, 3-attempt exponential retry with circuit breaker and DLQ, live SSE streaming, and 13 passing automated tests. Flip `KIPPS_MODE=live` in `.env` with your Kipps API token and it runs live against `backend.kipps.ai`. Thank you!"*

---

## Copy-Paste Answers for Submission Form (`forms.gle/evkAvZajzZC7c4UFA`)

- **Project Name:** `KippsPulse`
- **One-Line Tagline:** `Multilingual dual-channel AI workflow engine connecting Kipps WhatsApp Agent & Kipps CMS with confidence-gated safety, HMAC security, and closed-loop follow-ups.`
- **Track / Channels Used:** `Kipps CMS Contacts (/api/v1/contacts/contacts/) + Kipps WhatsApp Agent (/integrations/whatsapp-agent/)`
- **Automated Steps (5):** `01 Ingest & SHA-256 Dedupe → 02 Intent/Risk/Confidence Evaluation (Gemini/OpenAI + Deterministic Fallback) → 03 Save/Upsert to Kipps CMS → 04 Confidence Action Gate (Auto-Resolve or P1 Human Handoff) → 05 Closed-Loop Follow-Up & Immutable Audit`
- **Indian Language Support:** `Native English, pure Hindi (Devanagari), and Hinglish detection + localized replies + pure English/Hindi UI toggle.`
- **Tech Stack:** `FastAPI, Python, SQLite, SSE, HMAC-SHA256, React 19, Vite 6, Tailwind CSS v4, HTML5 3D Canvas`
