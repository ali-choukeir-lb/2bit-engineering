'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export default function LogoLink() {
  const pathname = usePathname()
  const [hovered, setHovered] = useState(false)

  function handleClick(e: React.MouseEvent) {
    if (pathname === '/') {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <Link
      href="/"
      className="group flex items-center gap-3 no-underline"
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <svg
        width="38"
        height="38"
        viewBox="0 0 38 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <rect
          x="1" y="1" width="36" height="36" rx="3"
          stroke={hovered ? 'rgba(96,165,250,0.9)' : 'rgba(59,130,246,0.5)'}
          strokeWidth="1"
          style={{ transition: 'stroke 0.3s' }}
        />
        <rect
          x="7" y="7" width="10" height="10" rx="1"
          stroke={hovered ? '#93c5fd' : '#60a5fa'}
          strokeWidth="1.2"
          fill={hovered ? 'rgba(59,130,246,0.2)' : 'none'}
          style={{ transition: 'all 0.3s' }}
        />
        <rect
          x="21" y="7" width="10" height="10" rx="1"
          stroke={hovered ? '#60a5fa' : 'rgba(96,165,250,0.35)'}
          strokeWidth="1.2"
          fill={hovered ? 'rgba(59,130,246,0.1)' : 'none'}
          style={{ transition: 'all 0.3s 0.05s' }}
        />
        <rect
          x="7" y="21" width="10" height="10" rx="1"
          stroke={hovered ? '#60a5fa' : 'rgba(96,165,250,0.35)'}
          strokeWidth="1.2"
          fill={hovered ? 'rgba(59,130,246,0.1)' : 'none'}
          style={{ transition: 'all 0.3s 0.1s' }}
        />
        <rect
          x="21" y="21" width="10" height="10" rx="1"
          stroke={hovered ? '#93c5fd' : '#60a5fa'}
          strokeWidth="1.2"
          fill={hovered ? 'rgba(59,130,246,0.2)' : 'none'}
          style={{ transition: 'all 0.3s 0.15s' }}
        />
        <line
          x1="17" y1="12" x2="21" y2="12"
          stroke={hovered ? 'rgba(96,165,250,0.9)' : 'rgba(96,165,250,0.4)'}
          strokeWidth={hovered ? 1.5 : 1}
          style={{ transition: 'all 0.3s' }}
        />
        <line
          x1="12" y1="17" x2="12" y2="21"
          stroke={hovered ? 'rgba(96,165,250,0.9)' : 'rgba(96,165,250,0.4)'}
          strokeWidth={hovered ? 1.5 : 1}
          style={{ transition: 'all 0.3s 0.05s' }}
        />
        <line
          x1="17" y1="26" x2="21" y2="26"
          stroke={hovered ? 'rgba(96,165,250,0.9)' : 'rgba(96,165,250,0.4)'}
          strokeWidth={hovered ? 1.5 : 1}
          style={{ transition: 'all 0.3s 0.1s' }}
        />
        <line
          x1="26" y1="17" x2="26" y2="21"
          stroke={hovered ? 'rgba(96,165,250,0.9)' : 'rgba(96,165,250,0.4)'}
          strokeWidth={hovered ? 1.5 : 1}
          style={{ transition: 'all 0.3s 0.15s' }}
        />
      </svg>

      <span className="text-xl font-bold tracking-tight text-[#f0f6ff] transition-colors group-hover:text-white">
        2<span className="h-display text-xl font-bold leading-[1.08] md:text-6xl lg:text-xl"> Bit</span>
      </span>
    </Link>
  )
}
