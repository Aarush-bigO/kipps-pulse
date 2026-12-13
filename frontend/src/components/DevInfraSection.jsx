import React, { useState } from 'react'
import { Check, ChevronRight, Copy, Plus, Minus, Terminal } from 'lucide-react'
import FiberWaveCanvas from './FiberWaveCanvas'

const CODE_TABS = {
  webhook: `curl -X POST http://127.0.0.1:8000/api/webhook/whatsapp \\
  -H "Content-Type: application/json" \\
  -d '{"phone":"+919811100234","name":"Rohan","track":"support","message":"Where is my order #4821?"}'`,
  kipps_cms: `POST https://backend.kipps.ai/api/v1/contacts/contacts/
Authorization: Bearer <KIPPS_API_TOKEN>
X-Organization-Id: <KIPPS_ORG_ID>

{"name":"Rohan","phone_number":"+919811100234","source":"whatsapp","tags":["en","auto-resolved"]}`,
  whatsapp: `POST https://backend.kipps.ai/integrations/whatsapp-agent/
Authorization: Bearer <KIPPS_API_TOKEN>
X-Organization-Id: <KIPPS_ORG_ID>

{"agent_id":"<KIPPS_WHATSAPP_AGENT_ID>","to":"+919811100234","message":"Order #4821 is in transit. ETA 24h."}`,
}

export default function DevInfraSection({ t }) {
  const [tab, setTab] = useState('webhook')
  const [copied, setCopied] = useState(false)
  const [openAcc, setOpenAcc] = useState(null)

  const handleCopy = () => {
    navigator.clipboard?.writeText(CODE_TABS[tab])
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section id="developers" className="bg-[#0A1633] text-white border-b border-white/10">
      <div className="kp-container-dark px-6 sm:px-10 py-18">
        {/* Crisp 1-line Two-Tone Dark H2 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="text-[28px] sm:text-[36px] font-light leading-[1.14] tracking-[-0.025em] text-white">
              {t.h2Bold} <span className="text-[#9CA8C7]">{t.h2Muted}</span>
            </h2>
          </div>
          <a
            href="https://app.kipps.ai/developers"
            target="_blank"
            rel="noreferrer"
            className="kp-btn inline-flex items-center gap-1.5 px-4 h-10 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-xs font-medium shrink-0 transition-colors"
          >
            {t.portalCta} <ChevronRight className="w-4 h-4 chev" />
          </a>
        </div>

        {/* Dot-Grid Topology + Compact Code Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          <div className="lg:col-span-6 rounded-[8px] border border-white/10 bg-[#0E1C3F] kp-dot-grid p-5 flex items-center justify-center">
            <svg viewBox="0 0 480 220" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
              <path d="M115 55 C165 55, 175 110, 200 110" fill="none" stroke="#635BFF" strokeWidth="1.8" className="animate-dash" />
              <path d="M115 165 C165 165, 175 110, 200 110" fill="none" stroke="#8BA4FF" strokeWidth="1.8" className="animate-dash" />
              <path d="M280 110 C315 110, 325 44, 355 44" fill="none" stroke="#34D399" strokeWidth="1.8" className="animate-dash" />
              <path d="M280 110 L355 110" fill="none" stroke="#F59E0B" strokeWidth="1.8" className="animate-dash" />
              <path d="M280 110 C315 110, 325 176, 355 176" fill="none" stroke="#38BDF8" strokeWidth="1.8" className="animate-dash" />

              <rect x="12" y="32" width="105" height="46" rx="6" fill="#132248" stroke="rgba(255,255,255,0.16)" />
              <text x="64" y="59" fill="#FFFFFF" fontSize="11" fontWeight="600" textAnchor="middle">WhatsApp</text>

              <rect x="12" y="142" width="105" height="46" rx="6" fill="#132248" stroke="rgba(255,255,255,0.16)" />
              <text x="64" y="169" fill="#FFFFFF" fontSize="11" fontWeight="600" textAnchor="middle">SHA-256</text>

              <rect x="195" y="75" width="90" height="70" rx="10" fill="#533AFD" stroke="#A5B4FC" strokeWidth="1.5" />
              <text x="240" y="108" fill="#FFFFFF" fontSize="12" fontWeight="700" textAnchor="middle">KippsPulse</text>
              <text x="240" y="124" fill="#E0E7FF" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">≥ 0.78</text>

              <rect x="355" y="22" width="114" height="44" rx="6" fill="#132248" stroke="rgba(52,211,153,0.45)" />
              <text x="412" y="48" fill="#6EE7B7" fontSize="10.5" fontWeight="600" textAnchor="middle">1. SAVE CMS</text>

              <rect x="355" y="88" width="114" height="44" rx="6" fill="#132248" stroke="rgba(245,158,11,0.45)" />
              <text x="412" y="114" fill="#FCD34D" fontSize="10.5" fontWeight="600" textAnchor="middle">2. ACTION</text>

              <rect x="355" y="154" width="114" height="44" rx="6" fill="#132248" stroke="rgba(56,189,248,0.45)" />
              <text x="412" y="180" fill="#7DD3FC" fontSize="10.5" fontWeight="600" textAnchor="middle">3. FOLLOW-UP</text>
            </svg>
          </div>

          <div className="lg:col-span-6 rounded-[8px] border border-white/10 bg-[#132248] overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b border-white/10 bg-[#0E1A38] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'webhook', label: 'Webhook' },
                  { id: 'kipps_cms', label: 'CMS API' },
                  { id: 'whatsapp', label: 'WhatsApp' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`px-2.5 py-1 rounded-[4px] text-[11px] font-mono transition ${
                      tab === t.id ? 'bg-[#533AFD] text-white' : 'text-[#9CA8C7] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button onClick={handleCopy} className="text-[11px] font-mono text-[#9CA8C7] hover:text-white flex items-center gap-1">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t.copied : t.copy}
              </button>
            </div>
            <pre className="p-4 text-[11.5px] leading-relaxed font-mono text-[#E3ECF7] overflow-x-auto flex-1">
              <code>{CODE_TABS[tab]}</code>
            </pre>
            <div className="px-4 py-2 border-t border-white/10 bg-[#0C1630] flex items-center justify-between text-[10px] font-mono text-[#9CA8C7]">
              <span className="flex items-center gap-1.5"><Terminal className="w-3 h-3 text-[#8BA4FF]" /> FastAPI + SQLite</span>
              <span className="text-emerald-400">pytest 4/4</span>
            </div>
          </div>
        </div>

        {/* Architectural Collapsible Accordion (keeps details tucked cleanly until clicked!) */}
        <div className="rounded-[8px] border border-white/10 divide-y divide-white/10 bg-[#0E1B3B] mb-12">
          {t.specs.map((item) => {
            const isOpen = openAcc === item.id
            return (
              <div key={item.id}>
                <button
                  onClick={() => setOpenAcc(isOpen ? null : item.id)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-white/[0.03] transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#533AFD]/25 text-[#A5B4FC]">
                      {item.tag}
                    </span>
                    <span className="text-sm font-medium text-white">{item.title}</span>
                  </div>
                  <span className="h-7 w-7 rounded-[4px] bg-white/10 text-[#A5B4FC] flex items-center justify-center">
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-[#9CA8C7] leading-relaxed max-w-3xl">
                    {item.body}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Luminous Fiber-Optic Wave + 3 Ultra-Clean Stat Numerals */}
        <div className="pt-4 border-t border-white/10">
          <FiberWaveCanvas />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div>
              <div className="text-[46px] font-light leading-none tracking-[-0.025em] kp-stat-gradient">&lt;50ms</div>
              <p className="text-xs text-[#9CA8C7] mt-2">{t.stat1Lbl}</p>
            </div>
            <div>
              <div className="text-[46px] font-light leading-none tracking-[-0.025em] kp-stat-gradient">{t.stat2Val}</div>
              <p className="text-xs text-[#9CA8C7] mt-2">{t.stat2Lbl}</p>
            </div>
            <div>
              <div className="text-[46px] font-light leading-none tracking-[-0.025em] kp-stat-gradient">100%</div>
              <p className="text-xs text-[#9CA8C7] mt-2">{t.stat3Lbl}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
