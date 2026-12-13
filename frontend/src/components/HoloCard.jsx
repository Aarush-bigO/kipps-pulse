import React, { useRef, useState } from 'react'

/**
 * Interactive 3D perspective tilt card with dynamic iridescent holographic sheen.
 */
export default function HoloCard({ children, className = '', maxTilt = 7 }) {
  const ref = useRef(null)
  const [style, setStyle] = useState({
    transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
  })
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 })

  const handleMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    const rx = (0.5 - py) * maxTilt * 2
    const ry = (px - 0.5) * maxTilt * 2
    setStyle({
      transform: `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.012,1.012,1.012)`,
      transition: 'transform 0.08s ease-out',
    })
    setGlare({ x: px * 100, y: py * 100, opacity: 0.24 })
  }

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
      transition: 'transform 0.45s cubic-bezier(0.165, 0.84, 0.44, 1)',
    })
    setGlare((g) => ({ ...g, opacity: 0 }))
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={style}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.85), rgba(139,164,255,0.28) 32%, rgba(218,75,254,0.12) 55%, transparent 72%)`,
        }}
      />
    </div>
  )
}
