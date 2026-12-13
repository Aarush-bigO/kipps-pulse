import json
import math
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class PulseStore:
    def __init__(self, db_path: str = "./kipps_pulse.db"):
        self.db_path = db_path
        self._init_db()

    def _conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, timeout=5.0, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA synchronous=NORMAL;")
        conn.execute("PRAGMA busy_timeout=5000;")
        conn.execute("PRAGMA temp_store=MEMORY;")
        conn.execute("PRAGMA cache_size=-16000;")
        return conn

    def _init_db(self) -> None:
        with self._conn() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS contacts (
                    phone TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT DEFAULT '',
                    source TEXT DEFAULT 'whatsapp',
                    assignee TEXT DEFAULT 'AI Agent',
                    tags TEXT DEFAULT '[]',
                    custom_fields TEXT DEFAULT '{}',
                    status TEXT DEFAULT 'open',
                    kipps_contact_id TEXT DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS conversations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    phone TEXT NOT NULL,
                    direction TEXT NOT NULL,
                    body TEXT NOT NULL,
                    language TEXT DEFAULT 'en',
                    channel TEXT DEFAULT 'whatsapp',
                    intent TEXT DEFAULT '',
                    confidence REAL DEFAULT 0.0,
                    status TEXT DEFAULT 'logged',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS runs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    idempotency_key TEXT UNIQUE NOT NULL,
                    phone TEXT NOT NULL,
                    track TEXT NOT NULL,
                    message TEXT NOT NULL,
                    decision TEXT NOT NULL,
                    confidence REAL NOT NULL,
                    intent TEXT NOT NULL,
                    language TEXT NOT NULL,
                    sentiment TEXT NOT NULL,
                    urgency TEXT NOT NULL,
                    handoff_reason TEXT DEFAULT '',
                    draft_reply TEXT DEFAULT '',
                    followup_message TEXT DEFAULT '',
                    followup_status TEXT DEFAULT 'scheduled',
                    approval_status TEXT DEFAULT 'none',
                    trace_json TEXT NOT NULL,
                    total_latency_ms INTEGER DEFAULT 0,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS audit_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_type TEXT NOT NULL,
                    request_id TEXT NOT NULL,
                    phone TEXT DEFAULT '',
                    run_id INTEGER DEFAULT 0,
                    engine TEXT DEFAULT '',
                    latency_ms INTEGER DEFAULT 0,
                    payload_json TEXT DEFAULT '{}',
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS dead_letter_queue (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    target TEXT NOT NULL,
                    phone TEXT DEFAULT '',
                    payload_json TEXT NOT NULL,
                    error TEXT NOT NULL,
                    attempts INTEGER DEFAULT 1,
                    created_at TEXT NOT NULL
                );

                CREATE INDEX IF NOT EXISTS idx_conv_phone_dir ON conversations (phone, direction);
                CREATE INDEX IF NOT EXISTS idx_runs_phone ON runs (phone, id DESC);
                CREATE INDEX IF NOT EXISTS idx_runs_decision ON runs (decision);
                CREATE INDEX IF NOT EXISTS idx_audit_req ON audit_events (request_id);
                CREATE INDEX IF NOT EXISTS idx_dlq_created ON dead_letter_queue (id DESC);
                """
            )

    def log_audit(
        self,
        event_type: str,
        request_id: str,
        phone: str = "",
        run_id: int = 0,
        engine: str = "",
        latency_ms: int = 0,
        payload: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        now = utc_now_iso()
        with self._conn() as conn:
            cur = conn.execute(
                """
                INSERT INTO audit_events (event_type, request_id, phone, run_id, engine, latency_ms, payload_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (event_type, request_id, phone, run_id, engine, latency_ms, json.dumps(payload or {}), now),
            )
            row = conn.execute("SELECT * FROM audit_events WHERE id = ?", (cur.lastrowid,)).fetchone()
            return self._row_to_audit(row)

    def list_audit_events(self, limit: int = 50) -> List[Dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT * FROM audit_events ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
            return [self._row_to_audit(r) for r in rows]

    def push_dlq(self, target: str, phone: str, payload: Dict[str, Any], error: str, attempts: int = 3) -> None:
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO dead_letter_queue (target, phone, payload_json, error, attempts, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (target, phone, json.dumps(payload), error, attempts, utc_now_iso()),
            )

    def list_dlq(self, limit: int = 25) -> List[Dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute(
                "SELECT * FROM dead_letter_queue ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
            res = []
            for r in rows:
                d = dict(r)
                d["payload"] = json.loads(d.pop("payload_json") or "{}")
                res.append(d)
            return res

    def get_dlq_item(self, item_id: int) -> Optional[Dict[str, Any]]:
        with self._conn() as conn:
            r = conn.execute("SELECT * FROM dead_letter_queue WHERE id = ?", (item_id,)).fetchone()
            if not r:
                return None
            d = dict(r)
            d["payload"] = json.loads(d.pop("payload_json") or "{}")
            return d

    def delete_dlq_item(self, item_id: int) -> None:
        with self._conn() as conn:
            conn.execute("DELETE FROM dead_letter_queue WHERE id = ?", (item_id,))

    def journal_mode(self) -> str:
        with self._conn() as conn:
            row = conn.execute("PRAGMA journal_mode;").fetchone()
            return str(row[0]).lower() if row else "unknown"

    def get_run_by_key(self, key: str) -> Optional[Dict[str, Any]]:
        with self._conn() as conn:
            row = conn.execute("SELECT * FROM runs WHERE idempotency_key = ?", (key,)).fetchone()
            return self._row_to_run(row) if row else None

    def count_inbound_messages(self, phone: str) -> int:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT COUNT(*) AS cnt FROM conversations WHERE phone = ? AND direction = 'inbound'",
                (phone,),
            ).fetchone()
            return int(row["cnt"]) if row else 0

    def upsert_contact(
        self,
        phone: str,
        name: str,
        tags: List[str],
        custom_fields: Dict[str, Any],
        assignee: str,
        status: str,
        email: str = "",
        kipps_contact_id: str = "",
    ) -> Dict[str, Any]:
        now = utc_now_iso()
        with self._conn() as conn:
            existing = conn.execute("SELECT * FROM contacts WHERE phone = ?", (phone,)).fetchone()
            if existing:
                old_tags = json.loads(existing["tags"] or "[]")
                merged_tags = sorted(set(old_tags).union(tags))
                old_cf = json.loads(existing["custom_fields"] or "{}")
                old_cf.update(custom_fields)
                conn.execute(
                    """
                    UPDATE contacts
                    SET name=?, email=COALESCE(NULLIF(?, ''), email),
                        assignee=?, tags=?, custom_fields=?, status=?,
                        kipps_contact_id=COALESCE(NULLIF(?, ''), kipps_contact_id),
                        updated_at=?
                    WHERE phone=?
                    """,
                    (
                        name or existing["name"],
                        email,
                        assignee,
                        json.dumps(merged_tags),
                        json.dumps(old_cf),
                        status,
                        kipps_contact_id,
                        now,
                        phone,
                    ),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO contacts (phone, name, email, source, assignee, tags, custom_fields, status, kipps_contact_id, created_at, updated_at)
                    VALUES (?, ?, ?, 'whatsapp', ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        phone,
                        name or f"WA User {phone[-4:]}",
                        email,
                        assignee,
                        json.dumps(sorted(set(tags))),
                        json.dumps(custom_fields),
                        status,
                        kipps_contact_id,
                        now,
                        now,
                    ),
                )
            row = conn.execute("SELECT * FROM contacts WHERE phone = ?", (phone,)).fetchone()
            return self._row_to_contact(row)

    def add_message(
        self,
        phone: str,
        direction: str,
        body: str,
        language: str = "en",
        intent: str = "",
        confidence: float = 0.0,
        status: str = "logged",
    ) -> Dict[str, Any]:
        now = utc_now_iso()
        with self._conn() as conn:
            cur = conn.execute(
                """
                INSERT INTO conversations (phone, direction, body, language, channel, intent, confidence, status, created_at)
                VALUES (?, ?, ?, ?, 'whatsapp', ?, ?, ?, ?)
                """,
                (phone, direction, body, language, intent, confidence, status, now),
            )
            row = conn.execute("SELECT * FROM conversations WHERE id = ?", (cur.lastrowid,)).fetchone()
            return dict(row)

    def create_run(self, data: Dict[str, Any]) -> Dict[str, Any]:
        now = utc_now_iso()
        with self._conn() as conn:
            cur = conn.execute(
                """
                INSERT INTO runs (
                    idempotency_key, phone, track, message, decision, confidence,
                    intent, language, sentiment, urgency, handoff_reason,
                    draft_reply, followup_message, followup_status, approval_status,
                    trace_json, total_latency_ms, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    data["idempotency_key"],
                    data["phone"],
                    data["track"],
                    data["message"],
                    data["decision"],
                    data["confidence"],
                    data["intent"],
                    data["language"],
                    data["sentiment"],
                    data["urgency"],
                    data.get("handoff_reason", ""),
                    data.get("draft_reply", ""),
                    data.get("followup_message", ""),
                    data.get("followup_status", "scheduled"),
                    data.get("approval_status", "none"),
                    json.dumps(data["trace"]),
                    data.get("total_latency_ms", 0),
                    now,
                ),
            )
            row = conn.execute("SELECT * FROM runs WHERE id = ?", (cur.lastrowid,)).fetchone()
            return self._row_to_run(row)

    def update_run_approval(self, run_id: int, approval_status: str, reply_text: str) -> Optional[Dict[str, Any]]:
        with self._conn() as conn:
            row = conn.execute("SELECT * FROM runs WHERE id = ?", (run_id,)).fetchone()
            if not row:
                return None
            trace = json.loads(row["trace_json"])
            trace.append(
                {
                    "step": "HUMAN_ACTION",
                    "status": "completed",
                    "detail": f"Operator marked '{approval_status}' and dispatched WhatsApp reply.",
                    "timestamp": utc_now_iso(),
                }
            )
            conn.execute(
                "UPDATE runs SET approval_status=?, draft_reply=?, trace_json=? WHERE id=?",
                (approval_status, reply_text, json.dumps(trace), run_id),
            )
            updated = conn.execute("SELECT * FROM runs WHERE id = ?", (run_id,)).fetchone()
            return self._row_to_run(updated)

    def update_followup_status(self, run_id: int, followup_status: str) -> Optional[Dict[str, Any]]:
        with self._conn() as conn:
            row = conn.execute("SELECT * FROM runs WHERE id = ?", (run_id,)).fetchone()
            if not row:
                return None
            trace = json.loads(row["trace_json"])
            updated_existing = False
            for item in trace:
                if item.get("step") == "FOLLOW_UP":
                    item["status"] = "completed"
                    item["detail"] = "Follow-up WhatsApp nudge dispatched and logged in Kipps CMS."
                    item["timestamp"] = utc_now_iso()
                    updated_existing = True
            if not updated_existing:
                trace.append(
                    {
                        "step": "FOLLOW_UP",
                        "status": "completed",
                        "detail": "Follow-up WhatsApp nudge dispatched and logged in Kipps CMS.",
                        "timestamp": utc_now_iso(),
                    }
                )
            conn.execute(
                "UPDATE runs SET followup_status=?, trace_json=? WHERE id=?",
                (followup_status, json.dumps(trace), run_id),
            )
            updated = conn.execute("SELECT * FROM runs WHERE id = ?", (run_id,)).fetchone()
            return self._row_to_run(updated)

    def list_contacts(self) -> List[Dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute("SELECT * FROM contacts ORDER BY updated_at DESC").fetchall()
            return [self._row_to_contact(r) for r in rows]

    def list_messages(self, phone: Optional[str] = None) -> List[Dict[str, Any]]:
        with self._conn() as conn:
            if phone:
                rows = conn.execute(
                    "SELECT * FROM conversations WHERE phone = ? ORDER BY id ASC", (phone,)
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM conversations ORDER BY id ASC").fetchall()
            return [dict(r) for r in rows]

    def list_runs(self) -> List[Dict[str, Any]]:
        with self._conn() as conn:
            rows = conn.execute("SELECT * FROM runs ORDER BY id DESC").fetchall()
            return [self._row_to_run(r) for r in rows]

    def stats(self) -> Dict[str, Any]:
        with self._conn() as conn:
            total_runs = conn.execute("SELECT COUNT(*) FROM runs").fetchone()[0]
            auto_resolved = conn.execute("SELECT COUNT(*) FROM runs WHERE decision='auto_resolved'").fetchone()[0]
            escalated = conn.execute("SELECT COUNT(*) FROM runs WHERE decision='escalated'").fetchone()[0]
            pending_approvals = conn.execute("SELECT COUNT(*) FROM runs WHERE approval_status='pending'").fetchone()[0]
            followups_sent = conn.execute("SELECT COUNT(*) FROM runs WHERE followup_status='sent'").fetchone()[0]
            contacts = conn.execute("SELECT COUNT(*) FROM contacts").fetchone()[0]
            return {
                "total_runs": total_runs,
                "auto_resolved": auto_resolved,
                "escalated": escalated,
                "pending_approvals": pending_approvals,
                "followups_sent": followups_sent,
                "total_contacts": contacts,
            }

    def metrics(self) -> Dict[str, Any]:
        base = self.stats()
        with self._conn() as conn:
            latencies = sorted(
                r[0] for r in conn.execute("SELECT total_latency_ms FROM runs WHERE total_latency_ms > 0").fetchall()
            )
            langs = {
                r[0]: r[1]
                for r in conn.execute("SELECT language, COUNT(*) FROM runs GROUP BY language").fetchall()
            }
            dlq_count = conn.execute("SELECT COUNT(*) FROM dead_letter_queue").fetchone()[0]
            audit_count = conn.execute("SELECT COUNT(*) FROM audit_events").fetchone()[0]

        def pct(vals: List[int], p: float) -> int:
            if not vals:
                return 0
            idx = min(len(vals) - 1, max(0, math.ceil(p * len(vals)) - 1))
            return int(vals[idx])

        total = base["total_runs"]
        return {
            **base,
            "p50_latency_ms": pct(latencies, 0.50),
            "p95_latency_ms": pct(latencies, 0.95),
            "auto_resolve_rate": round(base["auto_resolved"] / total, 3) if total else 0.0,
            "escalation_rate": round(base["escalated"] / total, 3) if total else 0.0,
            "language_breakdown": langs,
            "dlq_count": dlq_count,
            "audit_event_count": audit_count,
        }

    @staticmethod
    def _row_to_contact(row: sqlite3.Row) -> Dict[str, Any]:
        d = dict(row)
        d["tags"] = json.loads(d.get("tags") or "[]")
        d["custom_fields"] = json.loads(d.get("custom_fields") or "{}")
        return d

    @staticmethod
    def _row_to_run(row: sqlite3.Row) -> Dict[str, Any]:
        d = dict(row)
        d["trace"] = json.loads(d.pop("trace_json") or "[]")
        return d

    @staticmethod
    def _row_to_audit(row: sqlite3.Row) -> Dict[str, Any]:
        d = dict(row)
        d["payload"] = json.loads(d.pop("payload_json") or "{}")
        return d
