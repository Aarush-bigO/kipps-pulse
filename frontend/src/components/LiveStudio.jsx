import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  Globe2,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react'

const STEP_META = {
  INGEST: { en: 'Ingest & Dedupe', hi: 'इनजेस्ट और डिडुप', icon: Zap },
  EVALUATE: { en: 'Evaluate & Score', hi: 'मूल्यांकन और स्कोर', icon: Sparkles },
  SAVE_CMS: { en: 'Save to Kipps CMS', hi: 'किप्स सीएमएस में सेव', icon: Database },
  ACTION_GATE: { en: 'Decision Gate', hi: 'निर्णय गेट', icon: ShieldCheck },
  FOLLOW_UP: { en: 'Follow-Up Loop', hi: 'फ़ॉलो-अप लूप', icon: Clock },
  HUMAN_ACTION: { en: 'Human Resolution', hi: 'मानव समाधान', icon: UserCheck },
}

const INTENT_LABELS = {
  order_tracking: { en: 'Order Tracking', hi: 'ऑर्डर ट्रैकिंग' },
  refund_or_dispute: { en: 'Refund Dispute', hi: 'रिफंड विवाद' },
  urgent_escalation: { en: 'Urgent Escalation', hi: 'तत्काल एस्केलेशन' },
  enterprise_quote: { en: 'Enterprise Quote', hi: 'एंटरप्राइज़ प्रस्ताव' },
  pricing_or_demo: { en: 'Pricing & Demo', hi: 'कीमत और डेमो' },
  greeting_onboarding: { en: 'Onboarding', hi: 'शुरुआती संवाद' },
  repeat_unresolved: { en: 'Repeat Issue', hi: 'दोहराया गया विषय' },
  general_inquiry: { en: 'General Inquiry', hi: 'सामान्य पूछताछ' },
}

const STATUS_LABELS = {
  received: { en: 'Customer', hi: 'ग्राहक' },
  sent: { en: 'Auto Reply', hi: 'स्वतः उत्तर' },
  ack_sent: { en: 'Escalation Ack', hi: 'स्वीकृति भेजी' },
  human_approved: { en: 'Human Reply', hi: 'मानव उत्तर' },
  followup_sent: { en: 'Follow-Up Sent', hi: 'फ़ॉलो-अप भेजा' },
  completed: { en: 'Done', hi: 'पूर्ण' },
  scheduled: { en: 'Scheduled', hi: 'निर्धारित' },
  needs_review: { en: 'Needs Review', hi: 'समीक्षा आवश्यक' },
}

const STUDIO_UI = {
  en: {
    dedupeOk: 'Dedupe OK',
    gateReady: 'Decision Gate Ready',
    gateReadySub: 'Confidence score, language detection, and step-by-step trace appear here live.',
    confidenceGate: 'Confidence Gate',
    autoResolved: 'Auto-Resolved',
    humanEscalation: 'Human Escalation',
    synced: 'synced',
    cmsReady: 'Kipps CMS Contacts',
    cmsReadySub: 'Synced contact records, tags, and human approval packets appear here.',
    escalated: 'Escalated',
    resolved: 'Resolved',
    source: 'Source',
    assignee: 'Assignee',
    handoffPacket: 'Human Handoff Packet',
    approveSend: 'Approve & Send Reply',
    approvedDone: 'Approved & dispatched',
    autoFollowup: 'Automated Follow-Up',
    sent: 'Sent',
    scheduled: 'Scheduled',
    sendFollowup: 'Send Follow-Up Nudge',
    followupSynced: 'Follow-up sent & synced to CMS',
    toastDup: 'Duplicate webhook blocked via SHA-256 idempotency key',
    toastEsc: 'Escalated safely to Human Approval Drawer',
    toastOk: 'Saved to Kipps CMS & auto-resolved on WhatsApp',
    toastOffline: 'Backend offline: start FastAPI on :8000',
    toastApproved: 'Human reply dispatched via WhatsApp Agent',
  },
  hi: {
    dedupeOk: 'डिडुप ठीक',
    gateReady: 'निर्णय गेट तैयार',
    gateReadySub: 'विश्वास स्कोर, भाषा पहचान और चरण-दर-चरण ट्रेस यहाँ लाइव दिखेंगे।',
    confidenceGate: 'विश्वास गेट',
    autoResolved: 'स्वतः समाधान',
    humanEscalation: 'मानव एस्केलेशन',
    synced: 'सिंक हुए',
    cmsReady: 'किप्स सीएमएस संपर्क',
    cmsReadySub: 'सिंक किए गए संपर्क रिकॉर्ड, टैग और अनुमोदन पैकेट यहाँ दिखेंगे।',
    escalated: 'एस्केलेट',
    resolved: 'समाधान पूर्ण',
    source: 'स्रोत',
    assignee: 'ज़िम्मेदार',
    handoffPacket: 'मानव हैंडऑफ़ पैकेट',
    approveSend: 'मंज़ूर करें और उत्तर भेजें',
    approvedDone: 'मंज़ूर होकर भेजा गया',
    autoFollowup: 'स्वतः फ़ॉलो-अप',
    sent: 'भेजा गया',
    scheduled: 'निर्धारित',
    sendFollowup: 'फ़ॉलो-अप संदेश भेजें',
    followupSynced: 'फ़ॉलो-अप भेजा और सीएमएस से सिंक हुआ',
    toastDup: 'डुप्लिकेट वेबहुक SHA-256 की से सुरक्षित रूप से रोका गया',
    toastEsc: 'मानव अनुमोदन ड्रॉअर में सुरक्षित रूप से एस्केलेट किया गया',
    toastOk: 'किप्स सीएमएस में सेव और व्हाट्सऐप पर स्वतः हल हुआ',
    toastOffline: 'बैकएंड ऑफ़लाइन है: पोर्ट 8000 पर FastAPI शुरू करें',
    toastApproved: 'मानव उत्तर व्हाट्सऐप एजेंट से भेजा गया',
  },
}

const fmtIntent = (key, lang) => (INTENT_LABELS[key]?.[lang]) || key.replaceAll('_', ' ')
const fmtStatus = (key, lang) => (STATUS_LABELS[key]?.[lang]) || key.replaceAll('_', ' ')

export default function LiveStudio({ t, lang = 'en', onStatsChange }) {
  const [overview, setOverview] = useState({
    stats: {
      total_runs: 0,
      auto_resolved: 0,
      escalated: 0,
      pending_approvals: 0,
      followups_sent: 0,
      total_contacts: 0,
    },
    contacts: [],
    runs: [],
    messages: [],
    kipps_mode: 'sandbox',
    auto_resolve_threshold: 0.78,
  })
  const presets = t.presets || []
  const ui = STUDIO_UI[lang] || STUDIO_UI.en
  const [track, setTrack] = useState('support')
  const [selectedRunId, setSelectedRunId] = useState(null)
  const [activePreset, setActivePreset] = useState('')
  const [draftName, setDraftName] = useState('Aarav Patel')
  const [draftPhone, setDraftPhone] = useState('+919855512345')
  const [draftMsg, setDraftMsg] = useState('')
  const [replyEdit, setReplyEdit] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (text, tone = 'ok') => {
    setToast({ text, tone })
    setTimeout(() => setToast(null), 3200)
  }

  const refresh = async () => {
    const res = await fetch('/api/overview')
    const data = await res.json()
    setOverview(data)
    onStatsChange?.(data.stats, data.kipps_mode)
    if (!selectedRunId && data.runs.length > 0) {
      setSelectedRunId(data.runs[0].id)
      setReplyEdit(data.runs[0].draft_reply || '')
    }
  }

  useEffect(() => {
    refresh().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectedRun = useMemo(() => {
    if (!overview.runs.length) return null
    return overview.runs.find((r) => r.id === selectedRunId) || overview.runs[0]
  }, [overview.runs, selectedRunId])

  const selectedContact = useMemo(() => {
    if (!selectedRun) return overview.contacts[0] || null
    return overview.contacts.find((c) => c.phone === selectedRun.phone) || null
  }, [overview.contacts, selectedRun])

  useEffect(() => {
    if (selectedRun) setReplyEdit(selectedRun.draft_reply || '')
  }, [selectedRun?.id])

  useEffect(() => {
    if (selectedContact) {
      setDraftName(selectedContact.name)
      setDraftPhone(selectedContact.phone)
    }
  }, [selectedContact?.phone])

  const activeMessages = useMemo(() => {
    const phone = selectedRun?.phone
    if (!phone) return overview.messages
    return overview.messages.filter((m) => m.phone === phone)
  }, [overview.messages, selectedRun])

  const sendWebhook = async (payload, presetLabel = '') => {
    setLoading(true)
    if (presetLabel) setActivePreset(presetLabel)
    try {
      const res = await fetch('/api/webhook/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      await refresh()
      if (data.run?.id) {
        setSelectedRunId(data.run.id)
        setReplyEdit(data.run.draft_reply || '')
      }
      if (data.duplicate) {
        showToast(ui.toastDup, 'warn')
      } else if (data.run?.decision === 'escalated') {
        showToast(ui.toastEsc, 'warn')
      } else {
        showToast(ui.toastOk, 'ok')
      }
    } catch {
      showToast(ui.toastOffline, 'err')
    } finally {
      setLoading(false)
    }
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!draftMsg.trim()) return
    sendWebhook({
      phone: draftPhone.trim(),
      name: draftName.trim(),
      message: draftMsg.trim(),
      track,
      event_id: `ui_${Date.now()}`,
    })
    setDraftMsg('')
  }

  const handleApproval = async (action) => {
    if (!selectedRun) return
    setLoading(true)
    try {
      await fetch(`/api/runs/${selectedRun.id}/approval`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reply_text: replyEdit }),
      })
      await refresh()
      showToast(ui.toastApproved, 'ok')
    } finally {
      setLoading(false)
    }
  }

  const handleFollowup = async () => {
    if (!selectedRun) return
    setLoading(true)
    try {
      await fetch(`/api/runs/${selectedRun.id}/followup`, { method: 'POST' })
      await refresh()
      showToast('Follow-up nudge dispatched & synced to CMS', 'ok')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="studio" className="bg-white border-b border-[#E3E8EE]">
      <div className="kp-container px-6 sm:px-10 py-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h2 className="text-[28px] sm:text-[34px] font-light leading-[1.14] tracking-[-0.025em] text-[#061B31]">
            {t.h2Bold} <span className="text-[#425466]">{t.h2Muted}</span>
          </h2>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex bg-[#F6F9FC] border border-[#E3E8EE] rounded-[4px] p-0.5 text-xs">
              <button
                onClick={() => setTrack('support')}
                className={`px-3 py-1.5 rounded-[3px] font-medium transition ${
                  track === 'support' ? 'bg-white text-[#061B31] shadow-xs' : 'text-[#425466] hover:text-[#061B31]'
                }`}
              >
                {t.supportTrack}
              </button>
              <button
                onClick={() => setTrack('sales')}
                className={`px-3 py-1.5 rounded-[3px] font-medium transition ${
                  track === 'sales' ? 'bg-white text-[#061B31] shadow-xs' : 'text-[#425466] hover:text-[#061B31]'
                }`}
              >
                {t.salesTrack}
              </button>
            </div>
          </div>
        </div>

        {/* Elevated mesh Mesh Backdrop Framing the Live SaaS Window */}
        <div className="relative rounded-[12px] p-3 sm:p-5 bg-gradient-to-br from-[#EEF0FF] via-[#F6F9FC] to-[#FFF2EA] border border-[#E3E8EE]">
          {toast && (
            <div
              className={`absolute top-6 right-6 z-20 px-3.5 py-2 rounded-[6px] border text-xs font-medium shadow-lg ${
                toast.tone === 'err'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : toast.tone === 'warn'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {toast.text}
            </div>
          )}

          {/* Floating White Browser Chrome Window */}
          <div className="bg-white rounded-[8px] border border-[#E3E8EE] kp-float overflow-hidden">
            {/* Window Top Bar */}
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E3E8EE] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E3E8EE]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E3E8EE]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E3E8EE]" />
                <span className="ml-2 text-[11px] font-mono text-[#64748B]">
                  kippspulse.local/studio · {overview.kipps_mode === 'live' ? 'LIVE backend.kipps.ai' : 'SANDBOX MIRROR'}
                </span>
              </div>

              {/* Scenario Trigger Strip */}
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => {
                  const shortName = p.label.split(' (')[0]
                  const isActive = activePreset === p.label
                  return (
                    <button
                      key={p.label}
                      disabled={loading}
                      onClick={() =>
                        sendWebhook(
                          {
                            phone: p.phone,
                            name: p.name,
                            email: p.email,
                            message: p.message,
                            track: p.track,
                            event_id: `preset_${p.track}_${p.phone}`,
                          },
                          p.label
                        )
                      }
                      className={`px-2.5 py-1 rounded-[4px] border text-[11px] font-medium transition disabled:opacity-50 ${
                        isActive
                          ? 'bg-[#533AFD] border-[#533AFD] text-white'
                          : 'bg-white border-[#E3E8EE] text-[#061B31] hover:border-[#533AFD] hover:text-[#533AFD]'
                      }`}
                    >
                      ▶ {shortName}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 3-Column Interactive Light-Mode Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 h-[560px]">
              {/* Col 1: WhatsApp Stream */}
              <div className="lg:col-span-4 border-r border-[#E3E8EE] flex flex-col min-h-0 bg-[#FAFBFD]">
                <div className="px-4 py-2.5 border-b border-[#E3E8EE] bg-white flex items-center justify-between shrink-0">
                  <span className="text-xs font-semibold text-[#061B31] flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> {t.waThread}
                  </span>
                  <span className="text-[10px] font-mono text-[#64748B]">{lang === 'hi' ? 'हिंदी' : 'ENGLISH'}</span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
                  {activeMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4">
                      <p className="text-xs font-medium text-[#061B31]">{t.emptyWaTitle}</p>
                      <p className="text-[11px] text-[#64748B] mt-1">{t.emptyWaSub}</p>
                    </div>
                  ) : (
                    activeMessages.map((m) => (
                      <div key={m.id} className={`flex flex-col ${m.direction === 'inbound' ? 'items-start' : 'items-end'}`}>
                        <div
                          className={`max-w-[88%] rounded-[10px] px-3 py-2 text-xs leading-relaxed border ${
                            m.direction === 'inbound'
                              ? 'bg-white border-[#E3E8EE] text-[#061B31]'
                              : m.status === 'followup_sent'
                              ? 'bg-sky-50 border-sky-200 text-sky-950'
                              : m.status === 'human_approved'
                              ? 'bg-[#EEF0FF] border-indigo-200 text-[#061B31]'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          }`}
                        >
                          {m.body}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-[#64748B]">
                          {m.direction === 'inbound' ? 'Customer' : fmtStatus(m.status)}
                          {m.language && m.direction !== 'inbound' ? ` · ${m.language.toUpperCase()}` : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleCustomSubmit} className="shrink-0 p-3 border-t border-[#E3E8EE] bg-white space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      id="studio-contact-name"
                      name="studio_contact_name"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="bg-[#F6F9FC] border border-[#E3E8EE] rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#061B31] focus:outline-none focus:border-[#533AFD]"
                    />
                    <input
                      id="studio-contact-phone"
                      name="studio_contact_phone"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      placeholder="+91..."
                      className="bg-[#F6F9FC] border border-[#E3E8EE] rounded-[4px] px-2.5 py-1.5 text-[11px] font-mono text-[#061B31] focus:outline-none focus:border-[#533AFD]"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      id="studio-wa-msg"
                      name="studio_wa_msg"
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder={t.msgPlaceholder}
                      className="flex-1 bg-[#F6F9FC] border border-[#E3E8EE] rounded-[4px] px-2.5 py-1.5 text-xs text-[#061B31] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#533AFD]"
                    />
                    <button
                      type="submit"
                      disabled={loading || !draftMsg.trim()}
                      className="px-3 py-1.5 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-xs font-medium flex items-center gap-1 transition disabled:opacity-40"
                    >
                      <Send className="w-3.5 h-3.5" /> {t.send}
                    </button>
                  </div>
                </form>
              </div>

              {/* Col 2: Decision Timeline */}
              <div className="lg:col-span-4 border-r border-[#E3E8EE] flex flex-col min-h-0 bg-white">
                <div className="px-4 py-2.5 border-b border-[#E3E8EE] flex items-center justify-between shrink-0">
                  <span className="text-xs font-semibold text-[#061B31] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#533AFD]" /> {t.trace}
                  </span>
                  {selectedRun && (
                    <span className="text-[10px] font-mono text-[#64748B]">{selectedRun.total_latency_ms}ms · {ui.dedupeOk}</span>
                  )}
                </div>

                {overview.runs.length > 0 && (
                  <div className="shrink-0 px-3 py-2 border-b border-[#E3E8EE] bg-[#F8FAFC] flex gap-1.5 overflow-x-auto">
                    {overview.runs.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRunId(r.id)}
                        className={`shrink-0 px-2 py-1 rounded-[4px] text-[10px] font-medium border flex items-center gap-1.5 ${
                          selectedRun?.id === r.id
                            ? 'bg-white border-[#533AFD] text-[#533AFD]'
                            : 'bg-white/70 border-[#E3E8EE] text-[#425466]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            r.decision === 'auto_resolved' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        #{r.id} {fmtIntent(r.intent, lang)}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
                  {!selectedRun ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4">
                      <ShieldCheck className="w-6 h-6 text-[#CBD5E1] mb-2" />
                      <p className="text-xs font-medium text-[#061B31]">{ui.gateReady}</p>
                      <p className="text-[11px] text-[#64748B] mt-1">
                        {ui.gateReadySub}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="p-3.5 rounded-[6px] bg-[#F6F9FC] border border-[#E3E8EE] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase text-[#64748B]">
                            {ui.confidenceGate} (≥ {Math.round(overview.auto_resolve_threshold * 100)}%)
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold border ${
                              selectedRun.decision === 'auto_resolved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {selectedRun.decision === 'auto_resolved' ? ui.autoResolved : ui.humanEscalation}
                          </span>
                        </div>
                        <div className="flex items-end justify-between">
                          <div>
                            <div className="text-2xl font-semibold font-mono text-[#061B31]">
                              {Math.round(selectedRun.confidence * 100)}%
                            </div>
                            <div className="text-[11px] text-[#425466]">{fmtIntent(selectedRun.intent, lang)}</div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-white border border-[#E3E8EE] text-[10px] font-mono text-[#061B31] flex items-center gap-1">
                            <Globe2 className="w-3 h-3 text-[#533AFD]" /> {selectedRun.language.toUpperCase()}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#E3E8EE] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              selectedRun.confidence >= overview.auto_resolve_threshold ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.max(8, selectedRun.confidence * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="relative pl-2">
                        <div className="absolute left-[20px] top-3 bottom-3 w-px bg-[#E3E8EE]" />
                        <div className="space-y-3">
                          {selectedRun.trace.map((step, i) => {
                            const meta = STEP_META[step.step] || { en: step.step, hi: step.step, icon: ArrowRight }
                            const Icon = meta.icon
                            const isWarn = step.status === 'needs_review'
                            const isSched = step.status === 'scheduled'
                            return (
                              <div key={i} className="relative flex gap-3 items-start">
                                <div
                                  className={`relative z-10 h-6 w-6 shrink-0 rounded-full flex items-center justify-center border bg-white ${
                                    isWarn
                                      ? 'border-amber-400 text-amber-600'
                                      : isSched
                                      ? 'border-sky-400 text-sky-600'
                                      : 'border-emerald-400 text-emerald-600'
                                  }`}
                                >
                                  <Icon className="w-3 h-3" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-semibold text-[#061B31]">{meta[lang] || meta.en}</span>
                                    <span
                                      className={`text-[10px] font-medium ${
                                        isWarn ? 'text-amber-600' : isSched ? 'text-sky-600' : 'text-emerald-600'
                                      }`}
                                    >
                                      {fmtStatus(step.status, lang)}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] text-[#425466] leading-snug mt-0.5">{step.detail}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Col 3: Kipps CMS Contact & Escalation Actions */}
              <div className="lg:col-span-4 flex flex-col min-h-0 bg-[#FAFBFD]">
                <div className="px-4 py-2.5 border-b border-[#E3E8EE] bg-white flex items-center justify-between shrink-0">
                  <span className="text-xs font-semibold text-[#061B31] flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#533AFD]" /> {t.cmsActions}
                  </span>
                  <span className="text-[10px] font-mono text-[#64748B]">{overview.contacts.length} {ui.synced}</span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
                  {!selectedContact ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4">
                      <Database className="w-6 h-6 text-[#CBD5E1] mb-2" />
                      <p className="text-xs font-medium text-[#061B31]">{ui.cmsReady}</p>
                      <p className="text-[11px] text-[#64748B] mt-1">
                        {ui.cmsReadySub}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="p-3.5 rounded-[6px] bg-white border border-[#E3E8EE] space-y-2.5">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="text-xs font-semibold text-[#061B31]">{selectedContact.name}</div>
                            <div className="text-[11px] font-mono text-[#425466]">{selectedContact.phone}</div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold border ${
                              selectedContact.status === 'escalated'
                                ? 'bg-amber-50 border-amber-200 text-amber-800'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            }`}
                          >
                            {selectedContact.status === 'escalated' ? ui.escalated : ui.resolved}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-[#E3E8EE]">
                          <div>
                            <span className="text-[10px] text-[#64748B] block">{ui.source}</span>
                            <span className="text-[#061B31] font-medium capitalize">{selectedContact.source}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#64748B] block">{ui.assignee}</span>
                            <span className="text-[#061B31] font-medium">{selectedContact.assignee}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {selectedContact.tags.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded bg-[#F6F9FC] border border-[#E3E8EE] text-[10px] font-mono text-[#425466]"
                            >
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>

                      {selectedRun && selectedRun.decision === 'escalated' && (
                        <div className="p-3.5 rounded-[6px] bg-amber-50/70 border border-amber-300 space-y-2.5">
                          <div className="flex items-center justify-between text-amber-900">
                            <span className="text-xs font-semibold flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> {ui.handoffPacket}
                            </span>
                            <span className="text-[10px] font-mono font-semibold text-amber-700">P1</span>
                          </div>
                          <p className="text-[11px] text-amber-900/80 leading-snug">{selectedRun.handoff_reason}</p>
                          <textarea
                            id="studio-handoff-reply"
                            name="studio_handoff_reply"
                            rows={3}
                            value={replyEdit}
                            onChange={(e) => setReplyEdit(e.target.value)}
                            className="w-full bg-white border border-amber-300 rounded-[4px] p-2 text-xs text-[#061B31] focus:outline-none focus:border-[#533AFD]"
                          />
                          {selectedRun.approval_status === 'pending' ? (
                            <button
                              disabled={loading}
                              onClick={() => handleApproval('approve')}
                              className="w-full py-2 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> {ui.approveSend}
                            </button>
                          ) : (
                            <div className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4" /> {ui.approvedDone}
                            </div>
                          )}
                        </div>
                      )}

                      {selectedRun && (
                        <div className="p-3.5 rounded-[6px] bg-white border border-[#E3E8EE] space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#061B31]">{ui.autoFollowup}</span>
                            <span className="text-[10px] font-mono text-[#533AFD]">
                              {selectedRun.followup_status === 'sent' ? ui.sent : ui.scheduled}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#425466] leading-relaxed bg-[#F6F9FC] border border-[#E3E8EE] rounded p-2">
                            {selectedRun.followup_message}
                          </p>
                          {selectedRun.followup_status !== 'sent' ? (
                            <button
                              disabled={loading}
                              onClick={handleFollowup}
                              className="w-full py-2 rounded-[4px] border border-[#533AFD] text-[#533AFD] hover:bg-[#EEF0FF] font-medium text-xs transition"
                            >
                              {ui.sendFollowup}
                            </button>
                          ) : (
                            <div className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4" /> {ui.followupSynced}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Floating Architectural Annotated Code Strip below Live Studio */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: '01 · HMAC + Dedupe', code: 'verify_signature(t, v1) → sha256(key)' },
            { label: '02 · Kipps CMS Sync', code: 'POST /api/v1/contacts/contacts/' },
            { label: '03 · Audit & Telemetry', code: 'GET /api/audit · GET /api/metrics' },
          ].map((c) => (
            <div key={c.label} className="bg-white rounded-[6px] border border-[#E3E8EE] px-4 py-2.5 flex flex-col gap-0.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#533AFD] font-semibold">{c.label}</span>
              <code className="text-[11px] text-[#061B31] truncate">{c.code}</code>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
