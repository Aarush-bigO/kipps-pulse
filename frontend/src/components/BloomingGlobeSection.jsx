import React, { useEffect, useRef, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

/**
 * KippsPulse Radiant Sunburst / Dandelion Bloom:
 * Centered 4-stat tab strip above a full-bleed, bottom-anchored 60fps
 * blooming filament sunburst with glowing pinhead tips & Sunrise/Night toggle.
 */
export default function BloomingGlobeSection({ t }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [theme, setTheme] = useState('sunrise') // 'sunrise' | 'night'
  const canvasRef = useRef(null)
  const stats = t.stats

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = 0
    let w = 0
    let h = 0
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }

    // Deterministic pseudo-random generator for crisp organic dandelion distribution
    let seed = 1337
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    // 280 multi-tiered radiating filaments across the 180-degree upper horizon
    const COUNT = 280
    const filaments = Array.from({ length: COUNT }, (_, i) => {
      // Spread smoothly from -177° to -3° with natural jitter
      const baseT = i / (COUNT - 1)
      const angle = -Math.PI * (0.985 - baseT * 0.97) + (rand() - 0.5) * 0.016
      // Organic tiered lengths: inner dense glow + mid burst + tall outer dandelion stalks
      const tier = rand()
      const lengthFactor =
        tier < 0.28
          ? 0.34 + rand() * 0.24
          : tier < 0.72
            ? 0.58 + rand() * 0.24
            : 0.80 + rand() * 0.20
      const phase = rand() * Math.PI * 2
      const speed = 0.0007 + rand() * 0.0011
      const tipRadius = 1.15 + rand() * 1.15
      const width = 0.55 + rand() * 0.65
      const hueType = i % 3 // 0: magenta-coral, 1: violet-rose, 2: coral-gold
      return { angle, lengthFactor, phase, speed, tipRadius, width, hueType }
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)))
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)))
    }

    const onLeave = () => {
      pointer.tx = 0.5
      pointer.ty = 0.5
    }

    resize()
    window.addEventListener('resize', resize)
    canvas.addEventListener('mousemove', onMove, { passive: true })
    canvas.addEventListener('mouseleave', onLeave)

    const render = (now) => {
      pointer.x += (pointer.tx - pointer.x) * 0.055
      pointer.y += (pointer.ty - pointer.y) * 0.055

      const isNight = theme === 'night'
      const bloomScale = stats[activeIdx]?.bloomScale || 1
      ctx.clearRect(0, 0, w, h)

      const cx = w * 0.5
      const cy = h * 1.04
      const maxLen = Math.min(w * 0.48, h * 0.90) * (0.94 + (bloomScale - 0.9) * 0.25)

      // 1. Full-bleed atmospheric sunrise / midnight aurora backdrop
      if (isNight) {
        const bg = ctx.createLinearGradient(0, 0, 0, h)
        bg.addColorStop(0, '#071028')
        bg.addColorStop(0.55, '#0C1A42')
        bg.addColorStop(1, '#1A1148')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, w, h)

        const nightGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxLen * 1.25)
        nightGlow.addColorStop(0, 'rgba(218, 75, 254, 0.42)')
        nightGlow.addColorStop(0.38, 'rgba(83, 58, 253, 0.26)')
        nightGlow.addColorStop(0.75, 'rgba(0, 212, 255, 0.08)')
        nightGlow.addColorStop(1, 'rgba(7, 16, 40, 0)')
        ctx.fillStyle = nightGlow
        ctx.fillRect(0, 0, w, h)
      } else {
        // Pure white top fading smoothly into a warm golden-peach horizon aura
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, w, h)

        const warmAura = ctx.createRadialGradient(cx, cy, maxLen * 0.08, cx, cy, Math.max(w * 0.58, h * 1.15))
        warmAura.addColorStop(0, 'rgba(216, 118, 255, 0.48)')
        warmAura.addColorStop(0.24, 'rgba(255, 164, 138, 0.44)')
        warmAura.addColorStop(0.54, 'rgba(255, 206, 126, 0.42)')
        warmAura.addColorStop(0.82, 'rgba(255, 232, 188, 0.18)')
        warmAura.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = warmAura
        ctx.fillRect(0, 0, w, h)
      }

      // 2. Render 280 ultra-crisp radiating filaments with gentle breeze + cursor bend
      const windX = (pointer.x - 0.5) * 0.14
      const breatheScale = 1 + (0.5 - pointer.y) * 0.06

      for (let i = 0; i < filaments.length; i++) {
        const f = filaments[i]
        const wave = Math.sin(now * f.speed + f.phase) * 0.018
        const a = f.angle + wave + windX * (0.4 + f.lengthFactor * 0.6)
        const len = maxLen * f.lengthFactor * breatheScale * (1 + 0.025 * Math.cos(now * f.speed * 1.4 + f.phase))

        const ex = cx + Math.cos(a) * len
        const ey = cy + Math.sin(a) * len

        // Subtle organic curve midpoint for lifelike silk dandelion stems
        const bend = (Math.sin(now * f.speed * 0.9 + f.phase) * 10) + windX * 42 * f.lengthFactor
        const mx = cx + Math.cos(a) * (len * 0.55) + bend
        const my = cy + Math.sin(a) * (len * 0.55)

        const grad = ctx.createLinearGradient(cx, cy, ex, ey)
        if (isNight) {
          if (f.hueType === 0) {
            grad.addColorStop(0, 'rgba(218, 75, 254, 0.72)')
            grad.addColorStop(0.55, 'rgba(139, 164, 255, 0.52)')
            grad.addColorStop(1, 'rgba(0, 212, 255, 0.85)')
          } else {
            grad.addColorStop(0, 'rgba(124, 92, 255, 0.68)')
            grad.addColorStop(0.6, 'rgba(218, 75, 254, 0.55)')
            grad.addColorStop(1, 'rgba(255, 140, 108, 0.82)')
          }
        } else {
          if (f.hueType === 0) {
            grad.addColorStop(0, 'rgba(182, 74, 255, 0.78)')
            grad.addColorStop(0.45, 'rgba(235, 86, 174, 0.58)')
            grad.addColorStop(0.85, 'rgba(255, 134, 88, 0.55)')
            grad.addColorStop(1, 'rgba(255, 106, 128, 0.85)')
          } else if (f.hueType === 1) {
            grad.addColorStop(0, 'rgba(156, 76, 255, 0.74)')
            grad.addColorStop(0.5, 'rgba(224, 92, 188, 0.52)')
            grad.addColorStop(1, 'rgba(202, 78, 214, 0.82)')
          } else {
            grad.addColorStop(0, 'rgba(196, 82, 245, 0.72)')
            grad.addColorStop(0.5, 'rgba(255, 122, 92, 0.56)')
            grad.addColorStop(1, 'rgba(255, 148, 72, 0.84)')
          }
        }

        ctx.strokeStyle = grad
        ctx.lineWidth = f.width
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.quadraticCurveTo(mx, my, ex, ey)
        ctx.stroke()

        // Crisp glowing pinhead tip dot at the end of every filament
        ctx.fillStyle = isNight
          ? f.hueType === 0 ? '#00D4FF' : f.hueType === 1 ? '#E066FF' : '#FF9A76'
          : f.hueType === 0 ? '#E84A7F' : f.hueType === 1 ? '#9E3AFD' : '#F96B4B'
        ctx.beginPath()
        ctx.arc(ex, ey, f.tipRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      // 3. Soft luminous violet-orchid core right at the bottom-center origin
      const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxLen * 0.30)
      if (isNight) {
        core.addColorStop(0, 'rgba(232, 121, 249, 0.78)')
        core.addColorStop(0.45, 'rgba(124, 92, 255, 0.36)')
        core.addColorStop(1, 'rgba(124, 92, 255, 0)')
      } else {
        core.addColorStop(0, 'rgba(204, 102, 255, 0.72)')
        core.addColorStop(0.45, 'rgba(232, 124, 248, 0.32)')
        core.addColorStop(1, 'rgba(255, 190, 140, 0)')
      }
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(cx, cy, maxLen * 0.30, 0, Math.PI * 2)
      ctx.fill()

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
    }
  }, [activeIdx, theme, stats])

  return (
    <section className="bg-white border-b border-[#E3E8EE]">
      <div className="kp-container pt-16 sm:pt-20">
        <div className="text-center max-w-xl mx-auto px-6 mb-10">
          <h2 className="text-[28px] sm:text-[38px] font-light leading-[1.12] tracking-[-0.028em] text-[#061B31]">
            {t.h2}
          </h2>
        </div>

        {/* Production-grade 4-column Centered Stat Strip right above the Blooming Horizon */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#E3E8EE]">
          {stats.map((s, idx) => {
            const active = idx === activeIdx
            return (
              <button
                key={s.id}
                onClick={() => setActiveIdx(idx)}
                className={`text-center px-5 py-7 transition-all relative ${
                  idx > 0 ? 'lg:border-l border-[#E3E8EE]' : ''
                }`}
              >
                {active && (
                  <span
                    className="absolute top-0 left-0 right-0 h-[2px]"
                    style={{ background: 'linear-gradient(90deg, #533AFD, #DA4BFE, #FF8C6C)' }}
                  />
                )}
                <div
                  className={`text-[32px] sm:text-[40px] font-light tracking-[-0.03em] leading-none transition-colors ${
                    active ? 'text-[#061B31]' : 'text-[#8792A2] hover:text-[#425466]'
                  }`}
                >
                  {s.value}
                </div>
                <div
                  className={`text-xs mt-2.5 max-w-[180px] mx-auto leading-snug ${
                    active ? 'text-[#061B31] font-medium' : 'text-[#8792A2]'
                  }`}
                >
                  {s.label}
                </div>
              </button>
            )
          })}
        </div>

        {/* Full-Bleed Edge-to-Edge Radiant Horizon Sunburst Canvas (Full-Bleed Horizon) */}
        <div className="relative w-full overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-[360px] sm:h-[440px] block cursor-crosshair"
          />

          {/* Minimal Production-grade top-right square Sunrise/Night icon toggle */}
          <button
            type="button"
            aria-label={theme === 'sunrise' ? t.night : t.sunrise}
            title={theme === 'sunrise' ? t.night : t.sunrise}
            onClick={() => setTheme(theme === 'sunrise' ? 'night' : 'sunrise')}
            className={`absolute top-5 right-5 h-9 w-9 rounded-[4px] border flex items-center justify-center transition ${
              theme === 'night'
                ? 'bg-[#0A1633]/85 border-white/15 text-[#A5D8FF] hover:border-white/35'
                : 'bg-white/85 border-[#E3E8EE] text-[#C05CFF] hover:border-[#C05CFF]'
            } backdrop-blur`}
          >
            {theme === 'sunrise' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  )
}
