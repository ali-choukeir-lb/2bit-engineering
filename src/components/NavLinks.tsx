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
  { href: '/#contact', label: 'Contact', hash: 'contact' },
]

export default function NavLinks() {
  const pathname = usePathname()
  const [hash, setHash] = useState('')

  useEffect(() => {
    setHash(window.location.hash.replace('#', ''))
    const onHash = () => setHash(window.location.hash.replace('#', ''))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function isActive(link: (typeof links)[number]) {
    if (link.hash === null) return pathname === link.href
    return pathname === '/' && hash === link.hash
  }

  return (
    <>
      {links.map((l) => {
        const active = isActive(l)
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`nav-link rounded-md transition-colors hover:bg-[rgba(14,143,207,0.12)] ${active ? 'text-[#bfefff]' : ''}`}
              onClick={() => l.hash && setHash(l.hash)}
            >
              {active && (
                <span
                  className="mr-0.5"
                  style={{ color: "var(--primary-color)", textShadow: "0 0 6px rgba(14,143,207,0.9), 0 0 14px rgba(14,143,207,0.5)" }}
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
