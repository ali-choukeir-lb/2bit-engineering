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
      className="sticky top-0 z-50 flex justify-center px-5"
      style={{ paddingTop: scrolled ? '8px' : '16px', paddingBottom: scrolled ? '8px' : '16px', transition: 'padding 300ms ease', background: 'transparent' }}
    >
      {children}
    </header>
  )
}
