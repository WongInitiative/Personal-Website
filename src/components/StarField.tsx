"use client"

import React from "react"

// Fixed star data generated from a deterministic pattern — no randomness at render time
const STARS = Array.from({ length: 80 }, (_, i) => {
  // Deterministic pseudo-random based on index
  const seed = i * 2654435761
  const top = ((seed >>> 0) % 9500) / 100        // 0–95%
  const left = (((seed * 1234567) >>> 0) % 9900) / 100 // 0–99%
  const delay = ((seed * 987654) >>> 0) % 6000    // 0–6000ms
  const duration = 2000 + (((seed * 111317) >>> 0) % 3000) // 2000–5000ms
  const size = i % 5 === 0 ? 2 : 1               // occasional larger star
  const opacity = 0.3 + ((((seed * 31337) >>> 0) % 60) / 100) // 0.3–0.9
  return { top, left, delay, duration, size, opacity }
})

export function StarField() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            animation: `twinkle ${star.duration}ms ease-in-out ${star.delay}ms infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes twinkle {
          0%   { opacity: 0.1; transform: scale(0.8); }
          100% { opacity: 0.9; transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}
