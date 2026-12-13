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
    gateReadySub: 'Pick any scenario above to watch live intent scoring, Kipps CMS sync, and safety routing.',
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
    toastFollowup: 'Follow-up nudge dispatched & synced to CMS',
    tabTrace: 'Execution Trace',
    tabCms: 'Kipps CMS & Actions',
    runSelect: 'Select run',
  },
  hi: {
    dedupeOk: 'डिडुप ठीक',
    gateReady: 'निर्णय गेट तैयार',
    gateReadySub: 'लाइव स्कोरिंग, किप्स सीएमएस सिंक और सुरक्षा रूटिंग देखने के लिए ऊपर कोई परिदृश्य चुनें।',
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
    toastFollowup: 'फ़ॉलो-अप संदेश भेजा और सीएमएस से सिंक हुआ',
    tabTrace: 'निष्पादन ट्रेस',
    tabCms: 'किप्स सीएमएस और एक्शन',
    runSelect: 'रन चुनें',
  },
}

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

const fmtIntent = (key, lang) => INTENT_LABELS[key]?.[lang] || key.replaceAll('_', ' ')
const fmtStatus = (key, lang) => STATUS_LABELS[key]?.[lang] || key.replaceAll('_', ' ')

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
  const [rightTab, setRightTab] = useState('trace') // 'trace' | 'cms'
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
    const res = await fetch(`${API_BASE}/api/overview`)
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
      const res = await fetch(`${API_BASE}/api/webhook/whatsapp`, {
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
        setRightTab('cms')
        showToast(ui.toastEsc, 'warn')
      } else {
        setRightTab('trace')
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
      await fetch(`${API_BASE}/api/runs/${selectedRun.id}/approval`, {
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
      await fetch(`${API_BASE}/api/runs/${selectedRun.id}/followup`, { method: 'POST' })
      await refresh()
      showToast(ui.toastFollowup, 'ok')
    } finally {
      setLoading(false)
    }
  }

  const needsApproval = selectedRun?.decision === 'escalated' && selectedRun?.approval_status === 'pending'

  return (
    <section id="studio" className="bg-white border-b border-[#E3E8EE]">
      <div className="kp-container px-6 sm:px-10 py-20">
        {/* Section Header + Track Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h2 className="text-[28px] sm:text-[36px] font-light leading-[1.12] tracking-[-0.028em] text-[#061B31]">
            {t.h2Bold} <span className="text-[#425466]">{t.h2Muted}</span>
          </h2>

          <div className="inline-flex bg-[#F6F9FC] border border-[#E3E8EE] rounded-[6px] p-1 text-xs shrink-0">
            <button
              onClick={() => setTrack('support')}
              className={`px-3.5 py-1.5 rounded-[4px] font-medium transition ${
                track === 'support' ? 'bg-white text-[#061B31] shadow-xs' : 'text-[#425466] hover:text-[#061B31]'
              }`}
            >
              {t.supportTrack}
            </button>
            <button
              onClick={() => setTrack('sales')}
              className={`px-3.5 py-1.5 rounded-[4px] font-medium transition ${
                track === 'sales' ? 'bg-white text-[#061B31] shadow-xs' : 'text-[#425466] hover:text-[#061B31]'
              }`}
            >
              {t.salesTrack}
            </button>
          </div>
        </div>

        {/* Elevated Ambient Mesh Showcase Frame */}
        <div
          className="relative rounded-[14px] p-4 sm:p-6 border border-[#E3E8EE]"
          style={{
            background:
              'radial-gradient(circle at 12% 10%, rgba(83,58,253,0.10), transparent 45%), radial-gradient(circle at 90% 90%, rgba(255,140,108,0.14), transparent 50%), #F8FAFC',
          }}
        >
          {toast && (
            <div
              className={`absolute bottom-8 right-8 z-30 px-4 py-2.5 rounded-[6px] border text-xs font-medium shadow-lg backdrop-blur ${
                toast.tone === 'err'
                  ? 'bg-red-50/95 border-red-200 text-red-800'
                  : toast.tone === 'warn'
                  ? 'bg-amber-50/95 border-amber-200 text-amber-900'
                  : 'bg-emerald-50/95 border-emerald-200 text-emerald-900'
              }`}
            >
              {toast.text}
            </div>
          )}

          {/* Crisp Floating SaaS Application Frame */}
          <div className="bg-white rounded-[10px] border border-[#E3E8EE] kp-float overflow-hidden">
            {/* Calm Top Scenario Bar */}
            <div className="px-5 py-3.5 bg-[#FAFBFD] border-b border-[#E3E8EE] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono font-medium text-[#061B31]">kippspulse/studio</span>
                <span className="text-[11px] font-mono text-[#64748B] px-2 py-0.5 rounded bg-white border border-[#E3E8EE]">
                  {overview.kipps_mode === 'live' ? 'LIVE' : 'SANDBOX'}
                </span>
              </div>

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
                      className={`px-3 py-1.5 rounded-[5px] border text-xs font-medium transition disabled:opacity-50 ${
                        isActive
                          ? 'bg-[#533AFD] border-[#533AFD] text-white shadow-xs'
                          : 'bg-white border-[#E3E8EE] text-[#061B31] hover:border-[#533AFD] hover:text-[#533AFD]'
                      }`}
                    >
                      {shortName}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Spacious 2-Pane Split (5 cols WhatsApp | 7 cols Tabbed Inspector) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
              {/* Left Pane (5 cols): Calm WhatsApp Thread */}
              <div className="lg:col-span-5 lg:border-r border-b lg:border-b-0 border-[#E3E8EE] flex flex-col bg-[#FAFBFD] max-h-[640px]">
                <div className="px-5 py-3 border-b border-[#E3E8EE] bg-white flex items-center justify-between shrink-0">
                  <span className="text-xs font-semibold text-[#061B31] flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> {t.waThread}
                  </span>
                  <span className="text-[11px] font-mono text-[#64748B]">
                    {selectedContact ? selectedContact.name : lang === 'hi' ? 'हिंदी' : 'ENGLISH'}
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-3.5">
                  {activeMessages.length === 0 ? (
                    <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-6">
                      <div className="h-10 w-10 rounded-full bg-[#EEF0FF] text-[#533AFD] flex items-center justify-center mb-3">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <p className="text-sm font-medium text-[#061B31]">{t.emptyWaTitle}</p>
                      <p className="text-xs text-[#64748B] mt-1 max-w-[240px]">{t.emptyWaSub}</p>
                    </div>
                  ) : (
                    activeMessages.slice(-6).map((m) => (
                      <div key={m.id} className={`flex flex-col ${m.direction === 'inbound' ? 'items-start' : 'items-end'}`}>
                        <div
                          className={`max-w-[86%] rounded-[10px] px-3.5 py-2.5 text-[12.5px] leading-relaxed border ${
                            m.direction === 'inbound'
                              ? 'bg-white border-[#E3E8EE] text-[#061B31]'
                              : m.status === 'followup_sent'
                              ? 'bg-[#F0F9FF] border-sky-200 text-[#061B31]'
                              : m.status === 'human_approved'
                              ? 'bg-[#EEF0FF] border-[#C7D2FE] text-[#061B31]'
                              : 'bg-emerald-50/75 border-emerald-200 text-[#061B31]'
                          }`}
                        >
                          {m.body}
                        </div>
                        <span className="text-[10px] text-[#64748B] mt-1 px-1">
                          {fmtStatus(m.status, lang)}
                          {m.language ? ` · ${m.language.toUpperCase()}` : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Spacious, Never-Clipped Composer */}
                <form onSubmit={handleCustomSubmit} className="p-4 border-t border-[#E3E8EE] bg-white space-y-2.5 shrink-0">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      id="studio-contact-name"
                      name="studio_contact_name"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="bg-[#F6F9FC] border border-[#E3E8EE] rounded-[5px] px-3 py-1.5 text-xs text-[#061B31] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#533AFD]"
                    />
                    <input
                      id="studio-contact-phone"
                      name="studio_contact_phone"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      placeholder="+9198..."
                      className="bg-[#F6F9FC] border border-[#E3E8EE] rounded-[5px] px-3 py-1.5 text-xs font-mono text-[#061B31] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#533AFD]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="studio-wa-msg"
                      name="studio_wa_msg"
                      value={draftMsg}
                      onChange={(e) => setDraftMsg(e.target.value)}
                      placeholder={t.msgPlaceholder}
                      className="flex-1 bg-[#F6F9FC] border border-[#E3E8EE] rounded-[5px] px-3 py-2 text-xs text-[#061B31] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#533AFD]"
                    />
                    <button
                      type="submit"
                      disabled={loading || !draftMsg.trim()}
                      className="px-4 py-2 rounded-[5px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-40 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" /> {t.send}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Pane (7 cols): Spacious Tabbed Inspector */}
              <div className="lg:col-span-7 flex flex-col bg-white max-h-[640px]">
                {/* Top Decision Bar + Run Dropdown */}
                <div className="px-6 py-4 border-b border-[#E3E8EE] bg-[#FAFBFD]/60 flex flex-wrap items-center justify-between gap-4 shrink-0">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                        {ui.confidenceGate} (≥ {Math.round(overview.auto_resolve_threshold * 100)}%)
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-0.5">
                        <span className="text-2xl font-light font-mono text-[#061B31]">
                          {selectedRun ? `${Math.round(selectedRun.confidence * 100)}%` : '--'}
                        </span>
                        {selectedRun && (
                          <span
                            className={`px-2 py-0.5 rounded-[4px] text-[10px] font-semibold border ${
                              selectedRun.decision === 'auto_resolved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {selectedRun.decision === 'auto_resolved' ? ui.autoResolved : ui.humanEscalation}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {selectedRun && (
                      <span className="text-[11px] font-mono text-[#64748B] hidden sm:inline">
                        {selectedRun.total_latency_ms}ms · {ui.dedupeOk}
                      </span>
                    )}
                    {overview.runs.length > 0 && (
                      <select
                        id="studio-run-select"
                        name="studio_run_select"
                        aria-label={ui.runSelect}
                        value={selectedRun?.id || ''}
                        onChange={(e) => setSelectedRunId(Number(e.target.value))}
                        className="bg-white border border-[#E3E8EE] rounded-[5px] px-2.5 py-1.5 text-xs font-medium text-[#061B31] focus:outline-none focus:border-[#533AFD]"
                      >
                        {overview.runs.slice(0, 10).map((r) => (
                          <option key={r.id} value={r.id}>
                            #{r.id} · {fmtIntent(r.intent, lang)}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Clean 2-Tab Bar with #533AFD Indicator */}
                <div className="px-6 border-b border-[#E3E8EE] flex items-center gap-6 shrink-0 bg-white">
                  <button
                    onClick={() => setRightTab('trace')}
                    className={`py-3 text-xs font-medium border-b-2 transition flex items-center gap-1.5 ${
                      rightTab === 'trace'
                        ? 'border-[#533AFD] text-[#061B31]'
                        : 'border-transparent text-[#64748B] hover:text-[#061B31]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#533AFD]" />
                    {ui.tabTrace}
                  </button>
                  <button
                    onClick={() => setRightTab('cms')}
                    className={`py-3 text-xs font-medium border-b-2 transition flex items-center gap-1.5 ${
                      rightTab === 'cms'
                        ? 'border-[#533AFD] text-[#061B31]'
                        : 'border-transparent text-[#64748B] hover:text-[#061B31]'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5 text-[#533AFD]" />
                    {ui.tabCms}
                    {needsApproval && (
                      <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                    )}
                  </button>
                </div>

                {/* Tab Content (Zero Cramping, Generous Padding) */}
                <div className="flex-1 min-h-0 overflow-y-auto p-6">
                  {!selectedRun ? (
                    <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-6">
                      <ShieldCheck className="w-7 h-7 text-[#CBD5E1] mb-3" />
                      <p className="text-sm font-medium text-[#061B31]">{ui.gateReady}</p>
                      <p className="text-xs text-[#64748B] mt-1 max-w-sm">{ui.gateReadySub}</p>
                    </div>
                  ) : rightTab === 'trace' ? (
                    <div className="space-y-5">
                      {/* Confidence Progress Bar */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-[#EEF0FF] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              selectedRun.confidence >= overview.auto_resolve_threshold ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.max(8, selectedRun.confidence * 100)}%` }}
                          />
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#F6F9FC] border border-[#E3E8EE] text-[10px] font-mono text-[#061B31] flex items-center gap-1">
                          <Globe2 className="w-3 h-3 text-[#533AFD]" /> {selectedRun.language.toUpperCase()}
                        </span>
                      </div>

                      {/* Spacious Connected Vertical Timeline */}
                      <div className="relative pl-1">
                        <div className="absolute left-[17px] top-4 bottom-4 w-px bg-[#E3E8EE]" />
                        <div className="space-y-4">
                          {selectedRun.trace.map((step, i) => {
                            const meta = STEP_META[step.step] || { en: step.step, hi: step.step, icon: ArrowRight }
                            const Icon = meta.icon
                            const isWarn = step.status === 'needs_review'
                            const isSched = step.status === 'scheduled'
                            return (
                              <div key={i} className="relative flex gap-4 items-start">
                                <div
                                  className={`relative z-10 h-7 w-7 shrink-0 rounded-full flex items-center justify-center border bg-white ${
                                    isWarn
                                      ? 'border-amber-400 text-amber-600'
                                      : isSched
                                      ? 'border-sky-400 text-sky-600'
                                      : 'border-emerald-400 text-emerald-600'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0 flex-1 pt-0.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-[#061B31]">{meta[lang] || meta.en}</span>
                                    <span
                                      className={`text-[11px] font-medium ${
                                        isWarn ? 'text-amber-600' : isSched ? 'text-sky-600' : 'text-emerald-600'
                                      }`}
                                    >
                                      {fmtStatus(step.status, lang)}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#425466] leading-relaxed mt-0.5">{step.detail}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Clean Kipps CMS Contact Card */}
                      {selectedContact && (
                        <div className="p-4 rounded-[8px] bg-[#FAFBFD] border border-[#E3E8EE] space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-semibold text-[#061B31]">{selectedContact.name}</div>
                              <div className="text-xs font-mono text-[#425466]">{selectedContact.phone}</div>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold border ${
                                selectedContact.status === 'escalated'
                                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              }`}
                            >
                              {selectedContact.status === 'escalated' ? ui.escalated : ui.resolved}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs pt-2.5 border-t border-[#E3E8EE]">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#64748B] block">{ui.source}</span>
                              <span className="text-[#061B31] font-medium capitalize">{selectedContact.source}</span>
                            </div>
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#64748B] block">{ui.assignee}</span>
                              <span className="text-[#061B31] font-medium">{selectedContact.assignee}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {selectedContact.tags.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded bg-white border border-[#E3E8EE] text-[10.5px] font-mono text-[#425466]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Spacious P1 Human Handoff Drawer */}
                      {selectedRun.decision === 'escalated' && (
                        <div className="p-4 rounded-[8px] bg-amber-50/70 border border-amber-300 space-y-3">
                          <div className="flex items-center justify-between text-amber-900">
                            <span className="text-xs font-semibold flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> {ui.handoffPacket}
                            </span>
                            <span className="text-[10px] font-mono font-semibold text-amber-700 px-1.5 py-0.5 rounded bg-amber-100">
                              P1
                            </span>
                          </div>
                          <p className="text-xs text-amber-900/80 leading-relaxed">{selectedRun.handoff_reason}</p>
                          <textarea
                            id="studio-handoff-reply"
                            name="studio_handoff_reply"
                            rows={3}
                            value={replyEdit}
                            onChange={(e) => setReplyEdit(e.target.value)}
                            className="w-full bg-white border border-amber-300 rounded-[5px] p-2.5 text-xs text-[#061B31] leading-relaxed focus:outline-none focus:border-[#533AFD]"
                          />
                          {selectedRun.approval_status === 'pending' ? (
                            <button
                              disabled={loading}
                              onClick={() => handleApproval('approve')}
                              className="w-full py-2.5 rounded-[5px] bg-[#533AFD] hover:bg-[#4228E8] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition"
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

                      {/* Spacious Automated Follow-Up Card */}
                      <div className="p-4 rounded-[8px] bg-white border border-[#E3E8EE] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#061B31]">{ui.autoFollowup}</span>
                          <span className="text-[11px] font-mono text-[#533AFD]">
                            {selectedRun.followup_status === 'sent' ? ui.sent : ui.scheduled}
                          </span>
                        </div>
                        <p className="text-xs text-[#425466] leading-relaxed bg-[#FAFBFD] border border-[#E3E8EE] rounded-[5px] p-3">
                          {selectedRun.followup_message}
                        </p>
                        {selectedRun.followup_status !== 'sent' ? (
                          <button
                            disabled={loading}
                            onClick={handleFollowup}
                            className="w-full py-2.5 rounded-[5px] border border-[#533AFD] text-[#533AFD] hover:bg-[#EEF0FF] font-medium text-xs transition"
                          >
                            {ui.sendFollowup}
                          </button>
                        ) : (
                          <div className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                            <CheckCircle2 className="w-4 h-4" /> {ui.followupSynced}
                          </div>
                        )}
                      </div>
                    </div>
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
