'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const links = [
  { href: '/#services', label: 'Services', hash: 'services' },
  { href: '/#portfolio', label: 'Portfolio', hash: 'portfolio' },
  { href: '/#pricing', label: 'Pricing', hash: 'pricing' },
  { href: '/marketplace', label: 'Marketplace', hash: null },
  { href: '/about', label: 'About', hash: null },
  { href: '/#faq', label: 'FAQ', hash: 'faq' },
]

const hashSections = links.flatMap((l) => (l.hash ? [l.hash] : []))

export default function NavLinks() {
  const pathname = usePathname()
  const [activeHash, setActiveHash] = useState('')

  useEffect(() => {
    if (pathname !== '/') {
      setActiveHash('')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHash(entry.target.id)
          }
        }
      },
      // -80px top offset accounts for the sticky nav height;
      // -66% bottom margin means only the top ~third of the viewport triggers activation
      { rootMargin: '-80px 0px -66% 0px', threshold: 0 }
    )

    hashSections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [pathname])

  function isActive(link: (typeof links)[number]) {
    if (link.hash === null) return pathname === link.href
    return pathname === '/' && activeHash === link.hash
  }

  return (
    <>
      {links.map((l) => {
        const active = isActive(l)
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`nav-link rounded-md transition-colors hover:bg-[rgba(0,90,220,0.12)] ${active ? 'text-[#b0ccff]' : ''}`}
              onClick={() => l.hash && setActiveHash(l.hash)}
            >
              {active && (
                <span
                  className="mr-0.5"
                  style={{ color: "var(--primary-color)", textShadow: "0 0 6px rgba(0,90,220,0.9), 0 0 14px rgba(0,90,220,0.5)" }}
                >/</span>
              )}
              {l.label}
            </Link>
          </li>
        )
      })}
    </>
  )
}
