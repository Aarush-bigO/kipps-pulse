import React, { useEffect, useRef } from 'react'

/**
 * Real-time 60fps KippsPulse 3D Silk Ribbon & Organic Blooming Wave Canvas.
 * Renders layered, mouse-reactive translucent 3D silk folds + luminous organic petals.
 */
export default function HeroSilkCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId = 0
    let w = 0
    let h = 0
    const mouse = { x: 0.72, y: 0.42, tx: 0.72, ty: 0.42 }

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
      mouse.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)))
      mouse.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)))
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMove, { passive: true })

    const ribbons = [
      { yOff: 0.18, amp: 56, freq: 0.0041, speed: 0.0010, width: 138, c1: 'rgba(139,164,255,0.68)', c2: 'rgba(83,58,253,0.62)', c3: 'rgba(218,75,254,0.48)', shadow: 'rgba(83,58,253,0.22)' },
      { yOff: 0.39, amp: 76, freq: 0.0035, speed: -0.0009, width: 168, c1: 'rgba(99,91,255,0.58)', c2: 'rgba(224,64,251,0.56)', c3: 'rgba(255,107,74,0.62)', shadow: 'rgba(218,75,254,0.20)' },
      { yOff: 0.60, amp: 66, freq: 0.0046, speed: 0.0012, width: 152, c1: 'rgba(218,75,254,0.44)', c2: 'rgba(255,120,84,0.64)', c3: 'rgba(255,184,77,0.72)', shadow: 'rgba(255,120,84,0.18)' },
      { yOff: 0.78, amp: 48, freq: 0.0052, speed: -0.0011, width: 110, c1: 'rgba(255,140,108,0.38)', c2: 'rgba(255,184,77,0.62)', c3: 'rgba(255,214,102,0.55)', shadow: 'rgba(255,184,77,0.14)' },
    ]

    const drawBloomingFlower = (cx, cy, t) => {
      const petals = 14
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(t * 0.00028)
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2
        const pulse = 1 + 0.12 * Math.sin(t * 0.0018 + i * 0.9)
        const len = 115 * pulse
        const spread = 34 * (1 + 0.08 * Math.cos(t * 0.0014 + i))

        ctx.save()
        ctx.rotate(angle)
        const grad = ctx.createLinearGradient(0, 0, len, 0)
        if (i % 3 === 0) {
          grad.addColorStop(0, 'rgba(83,58,253,0.22)')
          grad.addColorStop(0.55, 'rgba(218,75,254,0.18)')
          grad.addColorStop(1, 'rgba(255,184,77,0.02)')
        } else if (i % 3 === 1) {
          grad.addColorStop(0, 'rgba(139,164,255,0.24)')
          grad.addColorStop(0.6, 'rgba(99,91,255,0.14)')
          grad.addColorStop(1, 'rgba(0,212,255,0.02)')
        } else {
          grad.addColorStop(0, 'rgba(255,140,108,0.22)')
          grad.addColorStop(0.6, 'rgba(255,184,77,0.16)')
          grad.addColorStop(1, 'rgba(218,75,254,0.02)')
        }

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(len * 0.35, -spread, len * 0.78, -spread * 0.65, len, 0)
        ctx.bezierCurveTo(len * 0.78, spread * 0.65, len * 0.35, spread, 0, 0)
        ctx.closePath()
        ctx.fill()

        // Crisp luminous petal vein
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'
        ctx.lineWidth = 0.7
        ctx.beginPath()
        ctx.moveTo(8, 0)
        ctx.quadraticCurveTo(len * 0.5, -spread * 0.18, len * 0.92, 0)
        ctx.stroke()
        ctx.restore()
      }
      ctx.restore()
    }

    const render = (t) => {
      mouse.x += (mouse.tx - mouse.x) * 0.045
      mouse.y += (mouse.ty - mouse.y) * 0.045

      ctx.clearRect(0, 0, w, h)

      // Diagonal sweeping 3D silk ribbons concentrated on right 65% of hero
      ctx.save()
      const startX = w * 0.22
      ribbons.forEach((rb, idx) => {
        const grad = ctx.createLinearGradient(startX, 0, w, h)
        grad.addColorStop(0, rb.c1)
        grad.addColorStop(0.5, rb.c2)
        grad.addColorStop(1, rb.c3)

        ctx.beginPath()
        const steps = 42
        const topPts = []
        const botPts = []
        for (let i = 0; i <= steps; i++) {
          const u = i / steps
          const x = startX + u * (w - startX + 80)
          const diag = (u - 0.5) * h * 0.42
          const mousePull = (mouse.y - 0.5) * 45 * Math.sin(u * Math.PI)
          const wave =
            Math.sin(x * rb.freq + t * rb.speed + idx * 1.4) * rb.amp +
            Math.cos(x * rb.freq * 0.55 - t * rb.speed * 1.3) * (rb.amp * 0.42)
          const cy = h * rb.yOff + diag + wave + mousePull
          const thickness = rb.width * (0.65 + 0.45 * Math.sin(u * Math.PI + t * 0.0008 + idx))
          topPts.push([x, cy - thickness * 0.5])
          botPts.push([x, cy + thickness * 0.5])
        }

        ctx.moveTo(topPts[0][0], topPts[0][1])
        for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1])
        for (let i = botPts.length - 1; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1])
        ctx.closePath()
        ctx.shadowColor = rb.shadow || 'rgba(83,58,253,0.18)'
        ctx.shadowBlur = 24
        ctx.shadowOffsetY = 8
        ctx.fillStyle = grad
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.shadowOffsetY = 0

        // Specular silk crest highlight (volumetric 3D sheen)
        ctx.strokeStyle = 'rgba(255,255,255,0.72)'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(topPts[0][0], topPts[0][1])
        for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1])
        ctx.stroke()

        // Inner soft specular ridge
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'
        ctx.lineWidth = 3.5
        ctx.beginPath()
        ctx.moveTo(topPts[0][0], topPts[0][1] + 10)
        for (let i = 1; i < topPts.length; i++) ctx.lineTo(topPts[i][0], topPts[i][1] + 10)
        ctx.stroke()
      })
      ctx.restore()

      // Interactive moveable luminous 3D flower following cursor gently on right side
      const fx = w * (0.76 + (mouse.x - 0.5) * 0.09)
      const fy = h * (0.44 + (mouse.y - 0.5) * 0.12)
      drawBloomingFlower(fx, fy, t)

      // Soft left-side white fade so headline typography stays razor crisp
      const mask = ctx.createLinearGradient(0, 0, w * 0.58, 0)
      mask.addColorStop(0, 'rgba(255,255,255,1)')
      mask.addColorStop(0.55, 'rgba(255,255,255,0.88)')
      mask.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = mask
      ctx.fillRect(0, 0, w * 0.58, h)

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  )
}
