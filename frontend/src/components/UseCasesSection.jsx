import React, { useState } from 'react'
import { ChevronRight } from 'lucide-react'

const CASES = {
  en: {
    spotlightEyebrow: 'KIPPS.AI SEASON 2 · DUAL-CHANNEL ARCHITECTURE',
    spotlightTitle: 'Building deterministic agent infrastructure for WhatsApp.',
    spotlightCta: 'Launch Live Studio',
    h2Bold: 'Built for every team.',
    h2Muted: 'Switch tracks to inspect real metrics.',
    items: [
      {
        id: 'd2c',
        tab: 'D2C Support',
        metric1: '−68%',
        label1: 'Ticket handle time',
        metric2: '35ms',
        label2: 'Kipps CMS sync',
        metric3: '100%',
        label3: 'Refunds human-gated',
        quote: 'Routine order tracking resolves automatically on WhatsApp, while double-charge disputes land in our P1 drawer with full CMS history.',
        author: 'Support Operations · D2C Commerce',
      },
      {
        id: 'sales',
        tab: 'B2B Sales',
        metric1: '3.2×',
        label1: 'Faster demo booking',
        metric2: '0',
        label2: 'Duplicate leads',
        metric3: '24/7',
        label3: 'Follow-up recovery',
        quote: 'Every WhatsApp inquiry is scored, tagged in Kipps CMS, and followed up automatically. High-value 100-seat enterprise quotes escalate straight to AEs.',
        author: 'Revenue Team · SaaS Sales',
      },
      {
        id: 'health',
        tab: 'Clinics',
        metric1: 'EN · HI',
        label1: 'Pure language modes',
        metric2: '99.99%',
        label2: 'Idempotent delivery',
        metric3: '3+ Steps',
        label3: 'Save → Act → Follow',
        quote: 'Patients book slots and receive reminders in pure English or Hindi with zero app downloads and zero missed follow-ups.',
        author: 'Front Desk · Diagnostics Network',
      },
      {
        id: 'fintech',
        tab: 'Fintech',
        metric1: 'HMAC',
        label1: 'Signed webhooks',
        metric2: '429',
        label2: 'Rate-limit protection',
        metric3: 'DLQ',
        label3: 'Zero dropped events',
        quote: 'Enterprise-grade HMAC signatures, replay windows, and an immutable audit ledger make WhatsApp automation safe for regulated workflows.',
        author: 'Platform Security · Fintech Ops',
      },
    ],
  },
  hi: {
    spotlightEyebrow: 'किप्स सीज़न 2 · ड्यूल-चैनल आर्किटेक्चर',
    spotlightTitle: 'व्हाट्सऐप के लिए विश्वसनीय एजेंट इंफ्रास्ट्रक्चर।',
    spotlightCta: 'लाइव स्टूडियो खोलें',
    h2Bold: 'हर टीम के लिए निर्मित।',
    h2Muted: 'वास्तविक परिणाम देखने के लिए टैब चुनें।',
    items: [
      {
        id: 'd2c',
        tab: 'डी2सी सपोर्ट',
        metric1: '−68%',
        label1: 'त्वरित समाधान समय',
        metric2: '35ms',
        label2: 'सीएमएस सिंक गति',
        metric3: '100%',
        label3: 'रिफंड मानव-समीक्षित',
        quote: 'सामान्य ऑर्डर प्रश्न व्हाट्सऐप पर स्वतः हल होते हैं, जबकि रिफंड विवाद पूरे संदर्भ के साथ विशेषज्ञ के पास जाते हैं।',
        author: 'सपोर्ट संचालन · डी2सी कॉमर्स',
      },
      {
        id: 'sales',
        tab: 'बी2बी सेल्स',
        metric1: '3.2×',
        label1: 'तेज़ डेमो बुकिंग',
        metric2: '0',
        label2: 'डुप्लिकेट लीड',
        metric3: '24/7',
        label3: 'स्वतः फ़ॉलो-अप',
        quote: 'हर व्हाट्सऐप पूछताछ किप्स सीएमएस में टैग होती है और बड़े एंटरप्राइज़ प्रस्ताव सीधे सेल्स टीम को भेजे जाते हैं।',
        author: 'रेवेन्यू टीम · सास सेल्स',
      },
      {
        id: 'health',
        tab: 'क्लिनिक',
        metric1: 'हिंदी · EN',
        label1: 'पृथक भाषा मोड',
        metric2: '99.99%',
        label2: 'सुरक्षित डिलीवरी',
        metric3: '3+ चरण',
        label3: 'सेव → एक्शन → फ़ॉलो',
        quote: 'मरीज़ बिना किसी ऐप के शुद्ध हिंदी या अंग्रेज़ी में स्लॉट बुक और फ़ॉलो-अप प्राप्त करते हैं।',
        author: 'फ्रंट डेस्क · स्वास्थ्य नेटवर्क',
      },
      {
        id: 'fintech',
        tab: 'फिनटेक',
        metric1: 'HMAC',
        label1: 'हस्ताक्षरित वेबहुक',
        metric2: '429',
        label2: 'रेट-लिमिट सुरक्षा',
        metric3: 'DLQ',
        label3: 'शून्य छूटे इवेंट',
        quote: 'एंटरप्राइज़-स्तरीय HMAC सत्यापन और ऑडिट लेजर व्हाट्सऐप ऑटोमेशन को पूर्णतः सुरक्षित बनाते हैं।',
        author: 'प्लेटफ़ॉर्म सुरक्षा · फिनटेक ऑप्स',
      },
    ],
  },
}

export default function UseCasesSection({ lang = 'en', onJumpToStudio }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const copy = CASES[lang] || CASES.en
  const active = copy.items[activeIdx] || copy.items[0]

  return (
    <section id="use-cases" className="bg-white border-b border-[#E3E8EE]">
      <div className="kp-container px-6 sm:px-10 py-16 space-y-16">
        {/* 1. Dark Cinematic Spotlight Banner */}
        <div className="relative rounded-[10px] overflow-hidden bg-[#0A1633] border border-[#1E2E58] px-7 sm:px-12 py-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 w-[420px] h-[320px] rounded-full opacity-55 blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(218,75,254,0.65) 0%, rgba(83,58,253,0.55) 45%, rgba(255,140,108,0.3) 80%, transparent 100%)',
            }}
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#A5B4FC] mb-2.5">
                {copy.spotlightEyebrow}
              </p>
              <h3 className="text-[24px] sm:text-[32px] font-light leading-[1.16] tracking-[-0.02em] text-white">
                {copy.spotlightTitle}
              </h3>
            </div>
            <button
              onClick={onJumpToStudio}
              className="kp-btn shrink-0 inline-flex items-center gap-1.5 px-5 h-11 rounded-[4px] bg-white hover:bg-[#F6F9FC] text-[#533AFD] text-sm font-semibold transition-colors"
            >
              {copy.spotlightCta} <ChevronRight className="w-4 h-4 chev" />
            </button>
          </div>
        </div>

        {/* 2. Tabbed Proof Strip (#533AFD top indicator bar) */}
        <div>
          <h2 className="text-[28px] sm:text-[34px] font-light leading-[1.14] tracking-[-0.025em] text-[#061B31] mb-8">
            {copy.h2Bold} <span className="text-[#425466]">{copy.h2Muted}</span>
          </h2>

          {/* Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#E3E8EE]">
            {copy.items.map((item, idx) => {
              const isAct = idx === activeIdx
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`relative py-4 text-left px-3 text-sm font-medium transition-colors ${
                    isAct ? 'text-[#061B31]' : 'text-[#8792A2] hover:text-[#425466]'
                  }`}
                >
                  {isAct && <span className="absolute top-0 left-0 right-0 h-[2px] bg-[#533AFD]" />}
                  {item.tab}
                </button>
              )
            })}
          </div>

          {/* Active Proof Panel */}
          <div className="mt-4 rounded-[8px] border border-[#E3E8EE] bg-[#F8FAFC] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 grid grid-cols-3 gap-4">
              {[
                { v: active.metric1, l: active.label1 },
                { v: active.metric2, l: active.label2 },
                { v: active.metric3, l: active.label3 },
              ].map((m, i) => (
                <div key={i} className="border-l-2 border-[#533AFD] pl-3">
                  <div className="text-xl sm:text-2xl font-light text-[#061B31] tracking-[-0.02em]">{m.v}</div>
                  <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{m.l}</div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-7">
              <p className="text-base sm:text-lg font-light text-[#061B31] leading-relaxed">
                “{active.quote}”
              </p>
              <div className="mt-3 text-xs font-mono text-[#533AFD]">{active.author}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
