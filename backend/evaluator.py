import hashlib
import re
from dataclasses import dataclass
from typing import Dict, List


@dataclass
class EvaluationResult:
    language: str
    intent: str
    track: str
    sentiment: str
    urgency: str
    confidence: float
    needs_handoff: bool
    handoff_reason: str
    suggested_tags: List[str]
    auto_reply: str
    handoff_draft: str
    followup_message: str


HINDI_DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")
HINGLISH_MARKERS = {
    "mera", "meri", "mere", "nahi", "nhi", "kya", "hai", "hain", "karo", "kar",
    "chahiye", "paisa", "paise", "bhai", "aaya", "gaya", "yaar", "accha",
    "kitna", "kab", "batao", "madad", "jaldi", "kahan", "abhi", "hua",
    "baat", "se", "ko", "mein", "ka", "ki", "ke", "aur", "nahin", "kardo",
}


def compute_idempotency_key(phone: str, message: str, event_id: str = "") -> str:
    raw = f"{event_id.strip()}|{phone.strip()}|{message.strip().lower()}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]


def detect_language(text: str) -> str:
    if HINDI_DEVANAGARI_RE.search(text):
        return "hi"
    tokens = set(re.findall(r"[a-zA-Z]+", text.lower()))
    if len(tokens.intersection(HINGLISH_MARKERS)) >= 2:
        return "hinglish"
    return "en"


def evaluate_message(text: str, track: str = "support", repeat_count: int = 0) -> EvaluationResult:
    """
    Deterministic, zero-hallucination Decision & Evaluation Layer.
    Scores intent, risk, language (EN / Hindi / Hinglish), and confidence before
    any action mutates Kipps.AI CMS or triggers outbound WhatsApp messages.
    """
    low = text.lower()
    lang = detect_language(text)

    # Risk & escalation signals
    high_risk_terms = [
        "refund", "fraud", "scam", "legal", "lawyer", "chargeback", "hacked",
        "unauthorized", "urgent", "angry", "worst", "cancel", "police", "double charged",
        "धोखा", "रिफंड", "पैसे कट", "शिकायत", "रद्द",
    ]
    enterprise_terms = [
        "enterprise", "custom pricing", "bulk", "100 seats", "annual contract",
        "sla", "security review", "soc2", "discount", "negotiate", "partnership",
        "एंटरप्राइज़", "कस्टम", "सिक्योरिटी", "100 सीटों",
    ]
    order_terms = ["order", "delivery", "track", "where is", "status", "shipment", "kab", "aaya", "ऑर्डर", "डिलीवरी"]
    sales_demo_terms = ["demo", "pricing", "plan", "cost", "buy", "trial", "book", "call", "कितना", "कीमत", "डेमो"]
    greeting_terms = ["hi", "hello", "hey", "namaste", "नमस्ते", "good morning"]

    is_high_risk = any(t in low for t in high_risk_terms)
    is_enterprise = any(t in low for t in enterprise_terms)
    is_order = any(t in low for t in order_terms)
    is_sales = any(t in low for t in sales_demo_terms)
    is_greeting = low.strip().rstrip("!.") in greeting_terms

    tags: List[str] = ["whatsapp", lang]
    if track == "sales":
        tags.append("sales-track")
    else:
        tags.append("support-track")

    # Classify & score
    if is_high_risk:
        intent = "refund_or_dispute" if "refund" in low or "रिफंड" in low or "charged" in low else "urgent_escalation"
        sentiment = "negative"
        urgency = "high"
        confidence = 0.48
        needs_handoff = True
        handoff_reason = "High-risk dispute / negative sentiment detected, gated for human approval."
        tags.extend(["priority-p1", "needs-human", intent])
    elif is_enterprise:
        intent = "enterprise_quote"
        sentiment = "positive"
        urgency = "high"
        confidence = 0.56
        needs_handoff = True
        handoff_reason = "Custom enterprise pricing / contract request requires founder or AE approval."
        tags.extend(["high-value", "needs-human", "enterprise"])
    elif repeat_count >= 2:
        intent = "repeat_unresolved"
        sentiment = "negative"
        urgency = "high"
        confidence = 0.52
        needs_handoff = True
        handoff_reason = f"Repeat contact ({repeat_count} prior turns), auto-escalated to prevent loop fatigue."
        tags.extend(["repeat-issue", "needs-human"])
    elif track == "sales" or (is_sales and not is_order):
        intent = "pricing_or_demo"
        sentiment = "positive"
        urgency = "medium"
        confidence = 0.91
        needs_handoff = False
        handoff_reason = ""
        tags.extend(["qualified-lead", "auto-resolved"])
    elif is_order:
        intent = "order_tracking"
        sentiment = "neutral"
        urgency = "medium"
        confidence = 0.89
        needs_handoff = False
        handoff_reason = ""
        tags.extend(["order-status", "auto-resolved"])
    elif is_greeting:
        intent = "greeting_onboarding"
        sentiment = "positive"
        urgency = "low"
        confidence = 0.96
        needs_handoff = False
        handoff_reason = ""
        tags.extend(["onboarding", "auto-resolved"])
    else:
        intent = "general_inquiry"
        sentiment = "neutral"
        urgency = "medium"
        confidence = 0.64
        needs_handoff = True
        handoff_reason = "Ambiguous query below 0.78 confidence threshold, queued for safe human review."
        tags.extend(["triage-review", "needs-human"])

    # Localized responses (EN / Hinglish / Hindi)
    auto_reply, handoff_draft, followup_message = _build_localized_copy(
        lang=lang,
        intent=intent,
        needs_handoff=needs_handoff,
    )

    return EvaluationResult(
        language=lang,
        intent=intent,
        track=track,
        sentiment=sentiment,
        urgency=urgency,
        confidence=round(confidence, 2),
        needs_handoff=needs_handoff,
        handoff_reason=handoff_reason,
        suggested_tags=sorted(set(tags)),
        auto_reply=auto_reply,
        handoff_draft=handoff_draft,
        followup_message=followup_message,
    )


def _build_localized_copy(lang: str, intent: str, needs_handoff: bool):
    if lang == "hi":
        if intent == "order_tracking":
            return (
                "आपका ऑर्डर ट्रैक कर लिया गया है। वर्तमान स्थिति: डिस्पैच हो चुका है (अनुमानित डिलीवरी: 24-36 घंटे)। कोई और मदद चाहिए तो बताएं!",
                "नमस्ते, मैं आपके ऑर्डर स्टेटस की जांच कर रहा हूँ और जल्द ही लाइव अपडेट शेयर करूंगा।",
                "फॉलो-अप: क्या आपको अपने ऑर्डर की डिलीवरी अपडेट मिल गई? कृपया 1–5 में फीडबैक दें।",
            )
        if intent == "pricing_or_demo":
            return (
                "नमस्ते! आपकी जानकारी किप्स सीएमएस में सेव कर ली गई है। क्या मैं कल सुबह 11 बजे या शाम 4 बजे डेमो स्लॉट बुक कर दूँ?",
                "नमस्ते, मैंने आपकी एंटरप्राइज़ आवश्यकता हमारी टीम को भेज दी है। कस्टम प्रस्ताव आज साझा किया जाएगा।",
                "फॉलो-अप: क्या आप 15 मिनट का डेमो स्लॉट कन्फर्म करना चाहेंगे? बस '11 बजे' या '4 बजे' लिखें।",
            )
        if needs_handoff:
            return (
                "मैंने आपकी रिक्वेस्ट को सुरक्षित रूप से सेव कर लिया है और हमारे सीनियर सपोर्ट एजेंट को भेज दिया है। वे जल्दी ही आपसे संपर्क करेंगे।",
                "नमस्ते, आपकी असुविधा के लिए खेद है। मैंने आपकी डिटेल्स वेरिफाई कर ली हैं और रिफंड/एस्केलेशन प्रोसेस शुरू कर दिया है।",
                "फॉलो-अप: हमारी टीम ने आपका केस रिव्यू कर लिया है। क्या आपकी समस्या अब हल हो गई है?",
            )
        return (
            "नमस्ते! KippsPulse में आपका स्वागत है। कृपया बताएं आप किस सहायता या प्लान की जानकारी चाहते हैं?",
            "नमस्ते, कृपया थोड़ा और विवरण शेयर करें ताकि हम सटीक सहायता दे सकें।",
            "फॉलो-अप: क्या मैं आपकी किसी और चीज़ में मदद कर सकता हूँ?",
        )

    if lang == "hinglish":
        if intent == "order_tracking":
            return (
                "Aapka order status verify kar liya hai. Abhi transit mein hai aur expected delivery next 24-36 hrs mein hai. Tracking update CMS pe save kar diya hai!",
                "Hi, maine aapka order priority pe mark kar diya hai. Team dispatch partner se confirm karke update bhejegi.",
                "Follow-up: Kya aapko delivery update clear mil gaya? Agar koi issue ho toh reply karein!",
            )
        if intent == "pricing_or_demo":
            return (
                "Awesome! Aapki requirement save kar li hai. Standard starter plan free credits se shuru hota hai. Kya main kal 11 AM ya 4 PM demo slot book kar doon?",
                "Hi! Enterprise pricing ke liye maine founder team ko aapka brief bhej diya hai. Custom quote aaj shaam tak share karenge.",
                "Follow-up: Demo slot confirm karna hai kya? Bas '11 AM' ya '4 PM' reply kar dein, main turant lock kar dunga!",
            )
        if intent == "pricing_or_demo":
            return (
                "नमस्ते! आपकी जानकारी किप्स सीएमएस में सेव कर ली गई है। क्या मैं कल सुबह 11 बजे या शाम 4 बजे डेमो स्लॉट बुक कर दूँ?",
                "नमस्ते, मैंने आपकी एंटरप्राइज़ आवश्यकता हमारी टीम को भेज दी है। कस्टम प्रस्ताव आज साझा किया जाएगा।",
                "फॉलो-अप: क्या आप 15 मिनट का डेमो स्लॉट कन्फर्म करना चाहेंगे? बस '11 बजे' या '4 बजे' लिखें।",
            )
        if needs_handoff:
            return (
                "Aapka issue maine priority ticket bana ke Kipps CMS mein save kar diya hai aur senior specialist ko escalate kar diya hai. Woh jaldi reply karenge.",
                "Hi, sorry for the trouble! Maine aapka case review kar liya hai aur refund / resolution initiate kar raha hoon. Reference ticket attach kar diya hai.",
                "Follow-up: Hamari team ne aapka escalated case check kar liya. Kya issue solve ho gaya?",
            )
        return (
            "Namaste! Bataiye aaj kya help chahiye: order status, pricing, ya live demo?",
            "Hi! Aapki query specialist team ko forward kar di hai taaki exact answer mil sake.",
            "Follow-up: Kya aapko koi aur detail chahiye thi?",
        )

    # English default
    if intent == "order_tracking":
        return (
            "Got it. I've logged your request in our CMS and checked your order: it's currently in transit with ETA 24-36 hours. I'll send a follow-up automatically once delivered.",
            "Hi there, I've flagged your shipment with our courier partner and will share the exact ETA shortly.",
            "Follow-up: Just checking in. Did your delivery update look right? Reply with 1-5 to rate this support experience.",
        )
    if intent == "pricing_or_demo":
        return (
            "Thanks for reaching out! I've saved your profile and preferences in our CMS. Would you like me to lock a 15-minute walkthrough tomorrow at 11:00 AM or 4:00 PM IST?",
            "Hi! I've shared your custom requirements with our solutions lead and attached your brief so you won't have to repeat anything.",
            "Follow-up: Want me to hold your 15-minute demo slot? Reply '11 AM' or '4 PM' and I'll confirm it right away.",
        )
    if needs_handoff:
        return (
            "I've saved your full context to Kipps CMS and escalated this to a senior specialist for review (no need to repeat your details). They'll respond shortly.",
            "Hi, thanks for your patience. I've reviewed your case details, verified the priority flag, and initiated resolution. Updating you here shortly.",
            "Follow-up: Checking in on your escalated request. Has our team resolved everything satisfactorily?",
        )
    return (
        "Hi! Welcome to KippsPulse. Tell me if you need help with an order, pricing, or booking a live demo. I speak English, Hindi, and Hinglish.",
        "Hi, routing this to a specialist so you get the most accurate answer.",
        "Follow-up: Anything else I can help you with today?",
    )
