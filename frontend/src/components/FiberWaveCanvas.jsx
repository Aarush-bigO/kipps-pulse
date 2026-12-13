import React, { useEffect, useRef } from 'react'

/**
 * KippsPulse Luminous Fiber-Optic Neon Wave Canvas above dark-mode stat numerals.
 */
export default function FiberWaveCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = 0
    let w = 0
    let h = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const render = (t) => {
      ctx.clearRect(0, 0, w, h)
      const lines = 16
      for (let i = 0; i < lines; i++) {
        const u = i / (lines - 1)
        const grad = ctx.createLinearGradient(0, 0, w, 0)
        grad.addColorStop(0, 'rgba(83, 58, 253, 0.05)')
        grad.addColorStop(0.28, 'rgba(255, 140, 108, 0.55)')
        grad.addColorStop(0.65, 'rgba(218, 75, 254, 0.6)')
        grad.addColorStop(1, 'rgba(0, 212, 255, 0.15)')

        ctx.strokeStyle = grad
        ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.85
        ctx.beginPath()
        for (let x = 0; x <= w; x += 14) {
          const nx = x / Math.max(1, w)
          const env = Math.sin(nx * Math.PI)
          const y =
            h * 0.5 +
            Math.sin(nx * 5.2 + t * 0.0011 + u * 3.1) * (24 * env) +
            Math.cos(nx * 2.8 - t * 0.0008 + u * 2.2) * (14 * env) +
            (u - 0.5) * 28
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="w-full h-28 block mb-6" />
}
