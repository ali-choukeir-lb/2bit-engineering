'use client'

import { useEffect, useState } from 'react'

export default function NavScrollWrapper({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className="glass-surface sticky top-0 z-50 px-5"
      style={{ padding: scrolled ? '6px 20px' : '12px 20px', transition: 'padding 300ms ease' }}
    >
      {children}
    </header>
  )
}
