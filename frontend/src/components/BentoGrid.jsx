import React, { useState } from 'react'
import { ArrowUpRight, Clock, Globe2, MessageSquare, X, Zap } from 'lucide-react'
import HoloCard from './HoloCard'

export default function BentoGrid({ t, onJumpToStudio }) {
  const [modalKey, setModalKey] = useState(null)
  const activeModal = modalKey ? t.details[modalKey] : null

  return (
    <section id="modules" className="bg-[#F8FAFC] border-b border-[#E3E8EE]">
      <div className="kp-container px-6 sm:px-10 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-[28px] sm:text-[34px] font-light leading-[1.14] tracking-[-0.025em] text-[#061B31]">
            {t.h2Bold} <span className="text-[#425466]">{t.h2Muted}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
          {/* Card 1 */}
          <HoloCard maxTilt={3} className="lg:col-span-8 rounded-[8px]">
            <div
              onClick={() => setModalKey('sync')}
              className="h-full group cursor-pointer bg-white border border-[#E3E8EE] rounded-[8px] pt-6 px-6 pb-0 relative overflow-hidden transition-all duration-300 hover:border-[#C7D2FE] flex flex-col justify-between"
            >
              {/* Atmospheric warm-peach + lavender corner glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-16 w-80 h-80 rounded-full opacity-60 blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(255,140,108,0.34), rgba(83,58,253,0.18) 55%, transparent 75%)' }}
              />
              <div className="relative z-10 flex items-center justify-between mb-6">
                <h3 className="text-[20px] font-medium text-[#061B31] tracking-[-0.02em]">{t.c1Title}</h3>
                <span className="h-8 w-8 shrink-0 rounded-[6px] bg-[#EEF0FF] text-[#533AFD] flex items-center justify-center transition-colors group-hover:bg-[#533AFD] group-hover:text-white">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 rounded-t-[8px] border-t border-x border-[#E3E8EE] bg-gradient-to-br from-[#EEF2FF]/90 via-[#F8FAFC] to-[#FFF1EB]/90 pt-5 px-5 pb-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                  <div className="bg-white rounded-[8px] border border-[#E3E8EE] p-4 kp-float">
                    <div className="flex items-center justify-between text-[11px] mb-2.5">
                      <span className="font-medium text-[#061B31] flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> {t.c1WaLabel}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {t.c1Badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#061B31] bg-[#F6F9FC] rounded p-2.5 border border-[#E3E8EE]">
                      {t.c1Quote}
                    </p>
                    <div className="mt-2.5 text-[10px] font-mono text-emerald-600 font-semibold">{t.c1Status}</div>
                  </div>

                  <div className="bg-white rounded-[8px] border border-[#E3E8EE] p-4 kp-float flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] mb-2">
                        <span className="font-semibold text-[#061B31]">{t.c1CmsTitle}</span>
                        <span className="text-[10px] font-mono text-[#533AFD] bg-[#EEF0FF] px-1.5 py-0.5 rounded">
                          {t.c1CmsSynced}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-[#061B31]">{t.c1ContactName}</div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['#whatsapp', '#order-status', '#resolved'].map((tag) => (
                        <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F6F9FC] border border-[#E3E8EE] text-[#425466]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </HoloCard>

          {/* Card 2 */}
          <HoloCard maxTilt={4} className="lg:col-span-4 rounded-[8px]">
            <div
              onClick={() => setModalKey('gate')}
              className="h-full group cursor-pointer bg-white border border-[#E3E8EE] rounded-[8px] pt-6 px-6 pb-0 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-[#C7D2FE]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-14 -left-10 w-64 h-64 rounded-full opacity-60 blur-3xl"
                style={{ background: 'radial-gradient(circle, rgba(83,58,253,0.24), rgba(0,212,255,0.12) 60%, transparent 78%)' }}
              />
              <div className="relative z-10 flex items-center justify-between mb-5">
                <h3 className="text-[20px] font-medium text-[#061B31] tracking-[-0.02em]">{t.c2Title}</h3>
                <span className="h-8 w-8 shrink-0 rounded-[6px] bg-[#EEF0FF] text-[#533AFD] flex items-center justify-center transition-colors group-hover:bg-[#533AFD] group-hover:text-white">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="relative z-10 space-y-2.5 bg-gradient-to-b from-[#F6F9FC] to-[#EEF0FF]/70 rounded-t-[8px] border-t border-x border-[#E3E8EE] p-4">
                <div className="flex items-center justify-between bg-white rounded-[6px] border border-[#E3E8EE] px-3 py-2.5 kp-float">
                  <span className="text-xs font-medium text-[#061B31]">{t.c2Row1}</span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">AUTO · 89</span>
                </div>
                <div className="flex items-center justify-between bg-white rounded-[6px] border border-amber-300 px-3 py-2.5 kp-float">
                  <span className="text-xs font-medium text-[#061B31]">{t.c2Row2}</span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800">P1 · 48</span>
                </div>
                <div className="flex items-center justify-between bg-white rounded-[6px] border border-[#E3E8EE] px-3 py-2.5 kp-float">
                  <span className="text-xs font-medium text-[#061B31]">{t.c2Row3}</span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#EEF0FF] text-[#533AFD]">AE · 56</span>
                </div>
              </div>
            </div>
          </HoloCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { key: 'lang', icon: Globe2, title: t.t1Title, sub: t.t1Sub },
            { key: 'dedupe', icon: Zap, title: t.t2Title, sub: t.t2Sub },
            { key: 'followup', icon: Clock, title: t.t3Title, sub: t.t3Sub },
          ].map(({ key, icon: Icon, title, sub }) => (
            <button
              key={key}
              onClick={() => setModalKey(key)}
              className="group text-left bg-white border border-[#E3E8EE] hover:border-[#C7D2FE] rounded-[8px] p-5 flex items-center justify-between transition"
            >
              <div className="flex items-center gap-3.5">
                <div className="h-9 w-9 rounded-[6px] border border-[#E3E8EE] bg-[#F8FAFC] text-[#533AFD] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#061B31]">{title}</div>
                  <div className="text-xs text-[#64748B]">{sub}</div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#533AFD] transition" />
            </button>
          ))}
        </div>
      </div>

      {activeModal && (
        <div
          onClick={() => setModalKey(null)}
          className="fixed inset-0 z-50 bg-[#061B31]/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[8px] border border-[#E3E8EE] max-w-md w-full p-6 kp-float">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-[10px] font-mono text-[#533AFD] bg-[#EEF0FF] px-2 py-0.5 rounded">{activeModal.endpoint}</span>
                <h3 className="text-lg font-medium text-[#061B31] mt-2">{activeModal.title}</h3>
              </div>
              <button
                aria-label="Close"
                onClick={() => setModalKey(null)}
                className="h-8 w-8 rounded-[6px] hover:bg-[#F6F9FC] text-[#64748B] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-[#425466] mb-5">
              {activeModal.bullets.map((b, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#533AFD] font-bold">·</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => {
                setModalKey(null)
                onJumpToStudio?.()
              }}
              className="w-full h-9 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-xs font-medium transition"
            >
              {t.modalCta}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
