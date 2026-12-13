import React, { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight, CheckCircle2, Database, Globe2, Mail, ShieldCheck, Zap } from 'lucide-react'
import { TRANSLATIONS } from './i18n'
import BentoGrid from './components/BentoGrid'
import UseCasesSection from './components/UseCasesSection'
import BloomingGlobeSection from './components/BloomingGlobeSection'
import LiveStudio from './components/LiveStudio'
import DevInfraSection from './components/DevInfraSection'
import HeroSilkCanvas from './components/HeroSilkCanvas'
import HoloCard from './components/HoloCard'

const MODULE_ICONS = [Database, ShieldCheck, Globe2, Zap]
const DEV_ICONS = [Database, ShieldCheck]

export default function App() {
  const [lang, setLang] = useState('en') // 'en' | 'hi' (strictly separated)
  const [liveStats, setLiveStats] = useState({ total_runs: 0, auto_resolved: 0, escalated: 0 })
  const [mode, setMode] = useState('sandbox')
  const [ticker, setTicker] = useState(99.9841)
  const [openMenu, setOpenMenu] = useState(null)

  const t = TRANSLATIONS[lang]

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    const id = setInterval(() => {
      setTicker((prev) => Number((prev + (Math.random() > 0.5 ? 0.0001 : -0.0001)).toFixed(4)))
    }, 2200)
    return () => clearInterval(id)
  }, [])

  const scrollToStudio = () => {
    setOpenMenu(null)
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-white text-[#061B31]" onClick={() => setOpenMenu(null)}>
      {/* 1. NAVBAR WITH DROPDOWNS + LANGUAGE DROPDOWN */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur border-b border-[#E3E8EE]">
        <div className="kp-container px-6 sm:px-10 h-16 flex items-center justify-between">
          <div className="flex items-center gap-7">
            <a href="#" className="text-[20px] font-bold tracking-[-0.04em] text-[#061B31]">
              kipps<span className="text-[#533AFD]">pulse</span>
            </a>

            <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#061B31]">
              {[
                { key: 'modules', label: t.nav.modules, items: t.dropdowns.modules, icons: MODULE_ICONS },
                { key: 'developers', label: t.nav.developers, items: t.dropdowns.developers, icons: DEV_ICONS },
              ].map(({ key, label, items, icons }) => (
                <div key={key} className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setOpenMenu(openMenu === key ? null : key)}
                    className="inline-flex items-center gap-1 hover:text-[#533AFD] transition-colors"
                  >
                    {label}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === key ? 'rotate-180 text-[#533AFD]' : ''}`} />
                  </button>

                  {openMenu === key && (
                    <div className="absolute left-0 top-10 w-64 bg-white rounded-[8px] border border-[#E3E8EE] p-2 kp-float z-50">
                      {items.map((item, idx) => {
                        const Icon = icons[idx] || Database
                        return (
                          <a
                            key={item.title}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-start gap-3 p-2.5 rounded-[6px] hover:bg-[#F6F9FC] transition"
                          >
                            <span className="h-7 w-7 rounded-[5px] bg-[#EEF0FF] text-[#533AFD] flex items-center justify-center shrink-0">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <div>
                              <div className="text-xs font-semibold text-[#061B31]">{item.title}</div>
                              <div className="text-[11px] text-[#64748B]">{item.desc}</div>
                            </div>
                          </a>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
              <a href="#studio" className="hover:text-[#533AFD] transition-colors">{t.nav.studio}</a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Dedicated Language Dropdown (Strictly English OR Hindi) */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                aria-label="Select language"
                onClick={() => setOpenMenu(openMenu === 'lang' ? null : 'lang')}
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-[4px] border border-[#E3E8EE] hover:border-[#533AFD] bg-white text-xs font-medium text-[#061B31] transition"
              >
                <Globe2 className="w-3.5 h-3.5 text-[#533AFD]" />
                <span>{t.langName}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${openMenu === 'lang' ? 'rotate-180 text-[#533AFD]' : ''}`} />
              </button>

              {openMenu === 'lang' && (
                <div className="absolute right-0 top-11 w-40 bg-white rounded-[8px] border border-[#E3E8EE] p-1.5 kp-float z-50">
                  {[
                    { code: 'en', label: 'English', sub: 'Pure English' },
                    { code: 'hi', label: 'हिंदी', sub: 'शुद्ध हिंदी' },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLang(opt.code)
                        setOpenMenu(null)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-[6px] transition flex items-center justify-between ${
                        lang === opt.code ? 'bg-[#EEF0FF] text-[#533AFD] font-semibold' : 'hover:bg-[#F6F9FC] text-[#061B31]'
                      }`}
                    >
                      <div>
                        <div className="text-xs">{opt.label}</div>
                        <div className="text-[10px] text-[#64748B] font-normal">{opt.sub}</div>
                      </div>
                      {lang === opt.code && <span className="h-1.5 w-1.5 rounded-full bg-[#533AFD]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="hidden lg:inline-flex items-center gap-1.5 px-3 h-9 rounded-[4px] border border-[#E3E8EE] text-xs font-mono text-[#425466]">
              <span className={`h-1.5 w-1.5 rounded-full ${mode === 'live' ? 'bg-emerald-500' : 'bg-[#533AFD]'}`} />
              {mode === 'live' ? t.nav.liveApi : t.nav.sandbox}
            </span>

            <button
              onClick={scrollToStudio}
              className="kp-btn inline-flex items-center gap-1 px-4 h-9 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-sm font-medium transition-colors"
            >
              {t.nav.liveDemo} <ChevronRight className="w-4 h-4 chev" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MINIMAL, BREATHING HERO */}
      <section className="relative overflow-hidden bg-white border-b border-[#E3E8EE]">
        <HeroSilkCanvas />

        <div className="kp-container relative z-10 px-6 sm:px-10 py-16 sm:py-24">
          <div className="inline-flex items-center gap-2 text-xs text-[#425466] mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>{t.hero.eyebrow}</span>
            <strong className="font-mono text-[#061B31] tabular-nums">{ticker}%</strong>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="text-[40px] sm:text-[56px] font-light leading-[1.06] tracking-[-0.034em] text-[#061B31]">
                {t.hero.h1Bold}{' '}
                <span className="text-[#425466]">{t.hero.h1Muted}</span>
              </h1>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  onClick={scrollToStudio}
                  className="kp-btn inline-flex items-center gap-1.5 px-6 h-12 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-sm font-medium transition-colors"
                >
                  {t.hero.ctaPrimary} <ChevronRight className="w-4 h-4 chev" />
                </button>
                <a
                  href="#developers"
                  className="kp-btn inline-flex items-center gap-1 text-sm font-medium text-[#061B31] hover:text-[#533AFD] transition-colors"
                >
                  {t.hero.ctaSecondary} <ChevronRight className="w-4 h-4 chev" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HoloCard maxTilt={6} className="rounded-[8px]">
                <div className="bg-white/95 backdrop-blur rounded-[8px] border border-[#E3E8EE] p-5 kp-float space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#E3E8EE] pb-2.5">
                    <span className="text-xs font-semibold text-[#061B31]">{t.hero.cardTitle}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EEF0FF] text-[#533AFD] font-semibold">
                      {liveStats.total_runs} {t.hero.cardRuns}
                    </span>
                  </div>

                  <div className="p-3 rounded-[6px] bg-[#F6F9FC] border border-[#E3E8EE] text-xs text-[#061B31] leading-relaxed">
                    {t.hero.cardSample}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-[5px] border border-[#E3E8EE] bg-white">
                      <div className="text-[10px] font-mono text-[#64748B]">{t.hero.stepSave}</div>
                      <div className="text-xs font-semibold text-[#061B31]">{t.hero.stepSaveVal}</div>
                    </div>
                    <div className="p-2 rounded-[5px] border border-amber-300 bg-amber-50">
                      <div className="text-[10px] font-mono text-amber-700">{t.hero.stepAction}</div>
                      <div className="text-xs font-semibold text-amber-900">{t.hero.stepActionVal}</div>
                    </div>
                    <div className="p-2 rounded-[5px] border border-[#E3E8EE] bg-white">
                      <div className="text-[10px] font-mono text-[#64748B]">{t.hero.stepFollow}</div>
                      <div className="text-xs font-semibold text-[#533AFD]">{t.hero.stepFollowVal}</div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E3E8EE] flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {t.hero.verified}
                    </span>
                    <button onClick={scrollToStudio} className="text-[#533AFD] font-medium hover:underline">
                      {t.hero.tryNow}
                    </button>
                  </div>
                </div>
              </HoloCard>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CALM 6-COLUMN MONOCHROME ECOSYSTEM WORDMARK BAR (KIPPSPULSE) */}
      <div className="bg-white border-b border-[#E3E8EE]">
        <div className="kp-container">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#E3E8EE]">
            {[
              { name: 'Kipps.AI', glyph: '◈' },
              { name: 'WhatsApp', glyph: '◉' },
              { name: 'FastAPI', glyph: '⚡' },
              { name: 'Gemini', glyph: '✦' },
              { name: 'SQLite', glyph: '⬡' },
              { name: 'OpenAPI', glyph: '◎' },
            ].map((brand) => (
              <div
                key={brand.name}
                className="h-16 flex items-center justify-center gap-2 text-[#425466]/80 hover:text-[#061B31] transition-colors select-none"
              >
                <span className="text-sm text-[#533AFD]/75">{brand.glyph}</span>
                <span className="text-[15px] font-semibold tracking-[-0.03em]">{brand.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. MODULAR BENTO */}
      <BentoGrid t={t.bento} onJumpToStudio={scrollToStudio} />

      {/* 4b. DARK SPOTLIGHT BANNER + TABBED USE-CASE PROOF */}
      <UseCasesSection lang={lang} onJumpToStudio={scrollToStudio} />

      {/* 5. 3D BLOOMING GLOBE */}
      <div id="globe">
        <BloomingGlobeSection t={t.globe} />
      </div>

      {/* 6. LIVE STUDIO */}
      <LiveStudio
        t={t.studio}
        lang={lang}
        onStatsChange={(s, m) => {
          setLiveStats(s)
          setMode(m)
        }}
      />

      {/* 7. DEVELOPER INFRASTRUCTURE */}
      <DevInfraSection t={t.dev} />

      {/* 8. PRE-FOOTER CTA BAND */}
      <section className="bg-white border-b border-[#E3E8EE]">
        <div className="kp-container px-6 sm:px-10 py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-[26px] sm:text-[32px] font-light tracking-[-0.028em] text-[#061B31]">
              {lang === 'hi' ? 'किप्सपल्स लाइव चलाने के लिए तैयार हैं?' : 'Ready to run dual-channel AI workflows?'}
            </h2>
            <p className="text-sm text-[#425466] mt-1">
              {lang === 'hi'
                ? 'सीधे लाइव स्टूडियो में व्हाट्सऐप और किप्स सीएमएस का 5-चरणीय लूप परखें।'
                : 'Test the 5-step WhatsApp Agent and Kipps CMS pipeline live in your browser.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={scrollToStudio}
              className="kp-btn inline-flex items-center gap-1.5 px-5 h-11 rounded-[4px] bg-[#533AFD] hover:bg-[#4228E8] text-white text-sm font-medium transition-colors"
            >
              {t.footer.cta} <ChevronRight className="w-4 h-4 chev" />
            </button>
            <a
              href="https://github.com/Aarush-bigO/kipps-pulse"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-5 h-11 rounded-[4px] border border-[#E3E8EE] hover:border-[#533AFD] text-[#061B31] text-sm font-medium transition-colors"
            >
              {lang === 'hi' ? 'गिटहब रेपो देखें' : 'View GitHub'}
            </a>
          </div>
        </div>
      </section>

      {/* 9. 4-COLUMN ARCHITECTURAL FOOTER */}
      <footer className="bg-[#F6F9FC]">
        <div className="kp-container px-6 sm:px-10 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-[#E3E8EE] text-xs">
            {[
              {
                heading: lang === 'hi' ? 'मॉड्यूल' : 'Modules',
                links: lang === 'hi'
                  ? [
                      { label: 'किप्स सीएमएस सिंक', href: '#modules' },
                      { label: 'निर्णय गेट', href: '#modules' },
                      { label: 'फ़ॉलो-अप लूप', href: '#modules' },
                      { label: 'लाइव स्टूडियो', href: '#studio' },
                    ]
                  : [
                      { label: 'Kipps CMS Sync', href: '#modules' },
                      { label: 'Confidence Gate', href: '#modules' },
                      { label: 'Follow-Up Loop', href: '#modules' },
                      { label: 'Live Studio', href: '#studio' },
                    ],
              },
              {
                heading: lang === 'hi' ? 'उपयोग के मामले' : 'Use Cases',
                links: lang === 'hi'
                  ? [
                      { label: 'डी2सी सपोर्ट', href: '#use-cases' },
                      { label: 'बी2बी सेल्स', href: '#use-cases' },
                      { label: 'क्लिनिक', href: '#use-cases' },
                      { label: 'फिनटेक', href: '#use-cases' },
                    ]
                  : [
                      { label: 'D2C Support', href: '#use-cases' },
                      { label: 'B2B Sales', href: '#use-cases' },
                      { label: 'Clinics', href: '#use-cases' },
                      { label: 'Fintech', href: '#use-cases' },
                    ],
              },
              {
                heading: lang === 'hi' ? 'डेवलपर्स' : 'Developers',
                links: lang === 'hi'
                  ? [
                      { label: 'वेबहुक और एचमैक', href: '#developers' },
                      { label: 'ऑडिट लेजर', href: '#developers' },
                      { label: 'रियल-टाइम एसएसई', href: '#developers' },
                      { label: 'ड्यूल-चैनल स्कीमा', href: '#developers' },
                    ]
                  : [
                      { label: 'Webhooks & HMAC', href: '#developers' },
                      { label: 'Audit Ledger', href: '#developers' },
                      { label: 'Live SSE Stream', href: '#developers' },
                      { label: 'Dual-Channel Schema', href: '#developers' },
                    ],
              },
              {
                heading: lang === 'hi' ? 'प्रोजेक्ट' : 'Project',
                links: [
                  { label: lang === 'hi' ? 'किप्स.एआई सीज़न 2' : 'Kipps.AI Season 2', href: '#' },
                  { label: lang === 'hi' ? 'ग्लोबल भाषाएं' : 'Indic Languages', href: '#globe' },
                  { label: lang === 'hi' ? 'गिटहब' : 'GitHub', href: 'https://github.com/Aarush-bigO/kipps-pulse', external: true },
                ],
              },
            ].map((col) => (
              <div key={col.heading}>
                <div className="font-semibold text-[#061B31] mb-3">{col.heading}</div>
                <ul className="space-y-2 text-[#425466]">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noreferrer' : undefined}
                        className="hover:text-[#533AFD] transition-colors"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[#061B31] text-base tracking-[-0.03em]">
                kipps<span className="text-[#533AFD]">pulse</span>
              </span>
              <button
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#E3E8EE] bg-white hover:border-[#533AFD] text-[#061B31] font-medium transition"
              >
                <Globe2 className="w-3 h-3 text-[#533AFD]" />
                {lang === 'hi' ? 'भारत (हिंदी)' : 'India (English)'}
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 text-xs text-[#64748B]">
              <span>{t.footer.meta}</span>
              <span className="text-[#CBD5E1]" aria-hidden="true">|</span>
              <a
                href="https://www.linkedin.com/in/aarush-bharti-667a43324/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[#061B31] hover:text-[#533AFD] transition-colors"
              >
                {lang === 'hi' ? 'लिंक्डइन' : 'LinkedIn'}
              </a>
              <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
              <a
                href="mailto:aarushbharti2005@gmail.com"
                className="inline-flex items-center gap-1 font-medium text-[#061B31] hover:text-[#533AFD] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#533AFD]" />
                aarushbharti2005@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
