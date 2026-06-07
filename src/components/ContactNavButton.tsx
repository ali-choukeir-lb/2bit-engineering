'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

const IDLE_MS = 10_000

export default function ContactNavButton() {
  const [visible, setVisible] = useState(true)
  const [pulse, setPulse] = useState(false)

  // Hide when the #contact section is in view
  useEffect(() => {
    const section = document.getElementById('contact')
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0.15 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  // Pulse once after IDLE_MS of no user interaction; reset timer on activity
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const reset = () => {
      setPulse(false)
      clearTimeout(timer)
      timer = setTimeout(() => setPulse(true), IDLE_MS)
    }

    reset()

    const events = ['mousemove', 'scroll', 'keypress', 'click'] as const
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [])

  return (
    <Link
      href="#contact"
      className={`btn-glass btn-trace btn-trace-fast hidden lg:inline-flex items-center px-5 py-1.5 text-sm font-bold rounded-full
        transition-[opacity,transform] duration-500
        ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
        ${pulse ? 'nav-cta-pulse' : ''}`}
      onAnimationEnd={() => setPulse(false)}
    >
      <span style={{
        background: "linear-gradient(90deg, #ffffff 0%, #b0ccff 100%)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}>
        Contact us
      </span>
    </Link>
  )
}
