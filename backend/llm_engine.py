import json
import os
from typing import Optional
import httpx

from evaluator import EvaluationResult, evaluate_message


SYSTEM_PROMPT = """You are KippsPulse's strict enterprise WhatsApp triage engine.
Return ONLY valid JSON with these exact keys:
{
  "language": "en" | "hi" | "hinglish",
  "intent": "order_tracking" | "refund_or_dispute" | "urgent_escalation" | "enterprise_quote" | "pricing_or_demo" | "greeting_onboarding" | "general_inquiry",
  "sentiment": "positive" | "neutral" | "negative",
  "urgency": "low" | "medium" | "high",
  "confidence": 0.0 to 1.0,
  "needs_handoff": true | false,
  "handoff_reason": "concise reason if needs_handoff else empty string",
  "suggested_tags": ["short-tag-1", "short-tag-2"],
  "auto_reply": "helpful reply in the EXACT same language as user",
  "handoff_draft": "specialist draft reply in the EXACT same language as user",
  "followup_message": "short follow-up CSAT or recovery ping in the EXACT same language as user"
}
Rules:
- Never mix Hindi and English unless the user wrote Hinglish.
- Always set needs_handoff=true and confidence < 0.65 for refund disputes, double charges, legal threats, or enterprise custom quotes.
"""


async def evaluate_with_llm_or_fallback(
    text: str,
    track: str = "support",
    repeat_count: int = 0,
) -> tuple[EvaluationResult, str]:
    """
    Attempts real Gemini or OpenAI structured JSON reasoning when an API key is configured.
    Falls back seamlessly to deterministic zero-hallucination `evaluate_message` if no key
    is set or on any upstream timeout/parse error.
    Returns: (EvaluationResult, engine_name)
    """
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()

    if gemini_key:
        res = await _call_gemini(gemini_key, text, track, repeat_count)
        if res is not None:
            return res, "gemini-2.0-flash"

    if openai_key:
        res = await _call_openai(openai_key, text, track, repeat_count)
        if res is not None:
            return res, "openai-gpt-4o-mini"

    return evaluate_message(text, track=track, repeat_count=repeat_count), "deterministic-policy-v2"


async def _call_gemini(
    api_key: str,
    text: str,
    track: str,
    repeat_count: int,
) -> Optional[EvaluationResult]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}"
    prompt = f"{SYSTEM_PROMPT}\nTrack: {track}\nPrior inbound turns: {repeat_count}\nUser message: {text}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.1},
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            raw = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
            return _parse_result(json.loads(raw), track)
    except Exception:
        return None


async def _call_openai(
    api_key: str,
    text: str,
    track: str,
    repeat_count: int,
) -> Optional[EvaluationResult]:
    url = "https://api.openai.com/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    payload = {
        "model": "gpt-4o-mini",
        "temperature": 0.1,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Track: {track}\nPrior inbound turns: {repeat_count}\nMessage: {text}"},
        ],
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            raw = resp.json()["choices"][0]["message"]["content"]
            return _parse_result(json.loads(raw), track)
    except Exception:
        return None


def _parse_result(data: dict, track: str) -> EvaluationResult:
    lang = data.get("language", "en")
    if lang not in ("en", "hi", "hinglish"):
        lang = "en"
    conf = max(0.0, min(1.0, float(data.get("confidence", 0.5))))
    tags = [str(t).strip().lower() for t in data.get("suggested_tags", []) if str(t).strip()]
    tags = sorted(set(tags + ["whatsapp", lang, f"{track}-track"]))
    return EvaluationResult(
        language=lang,
        intent=str(data.get("intent", "general_inquiry")),
        track=track,
        sentiment=str(data.get("sentiment", "neutral")),
        urgency=str(data.get("urgency", "medium")),
        confidence=round(conf, 2),
        needs_handoff=bool(data.get("needs_handoff", conf < 0.78)),
        handoff_reason=str(data.get("handoff_reason", "")),
        suggested_tags=tags,
        auto_reply=str(data.get("auto_reply", "")),
        handoff_draft=str(data.get("handoff_draft", "")),
        followup_message=str(data.get("followup_message", "")),
    )
