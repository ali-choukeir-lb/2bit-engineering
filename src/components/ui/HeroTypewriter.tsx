'use client'

import { useState, useEffect } from 'react'

const WORDS = ['websites.', 'dashboards.', 'REST APIs.', 'automations.', 'custom platforms.', 'menus.']

export default function HeroTypewriter() {
  const [wordIndex, setWordIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = WORDS[wordIndex]
    let timeout: ReturnType<typeof setTimeout>

    if (deleting) {
      if (displayed.length === 0) {
        timeout = setTimeout(() => {
          setWordIndex((i) => (i + 1) % WORDS.length)
          setDeleting(false)
        }, 300)
      } else {
        timeout = setTimeout(() => setDisplayed((t) => t.slice(0, -1)), 55)
      }
    } else {
      if (displayed.length === word.length) {
        timeout = setTimeout(() => setDeleting(true), 1800)
      } else {
        timeout = setTimeout(
          () => setDisplayed((t) => word.slice(0, t.length + 1)),
          85
        )
      }
    }

    return () => clearTimeout(timeout)
  }, [displayed, deleting, wordIndex])

  return (
    <p className="text-lg font-medium md:text-xl" style={{ color: '#90b8ff' }}>
      We build{' '}
      <span className="inline-block">
        {displayed}
        <span
          aria-hidden
          className="ml-px inline-block h-[1.1em] w-0.5 translate-y-[2px] animate-pulse rounded-sm align-middle"
          style={{ background: '#90b8ff' }}
        />
      </span>
    </p>
  )
}
