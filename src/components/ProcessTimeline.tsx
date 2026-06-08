'use client'

import { useState, useEffect } from 'react'

const steps = [
  {
    step: "01",
    title: "Discovery call",
    body: "30 minutes, no obligation. We learn what you need, you learn how we work. If we're not a fit, we'll say so.",
  },
  {
    step: "02",
    title: "Scope & proposal",
    body: "Fixed scope, fixed price. No hourly drift. You approve the plan before a single line of code is written.",
  },
  {
    step: "03",
    title: "Build & review",
    body: "Regular check-ins as we build. You see real progress — not a big reveal at the end.",
  },
  {
    step: "04",
    title: "Deploy & hand over",
    body: "We deploy, document, and hand over the repo, database, and server config. You own everything.",
  },
]

function StepCard({ s, active }: { s: (typeof steps)[number]; active: boolean }) {
  return (
    <div
      className="glass-card flex h-full flex-col gap-2 rounded-2xl p-5 transition-all duration-500"
      style={{
        borderColor: active ? 'rgba(0,90,220,0.65)' : 'rgba(0,119,255,0.22)',
        boxShadow: active
          ? '0 0 0 1px rgba(0,90,220,0.22) inset, 0 0 36px rgba(0,90,220,0.30), 0 8px 28px rgba(0,0,0,0.45)'
          : '0 8px 24px rgba(0,0,0,0.35)',
      }}
    >
      <h3
        className="text-base font-bold transition-colors duration-500"
        style={{ color: active ? '#b0ccff' : 'var(--on-secondary)' }}
      >
        {s.title}
      </h3>
      <p className="text-sm leading-relaxed text-on-secondary/70">{s.body}</p>
    </div>
  )
}

function Node({ step, active, lit }: { step: string; active: boolean; lit: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      {active && (
        <div
          className="absolute size-14 animate-ping rounded-full opacity-20"
          style={{ background: 'rgba(0,110,255,0.6)' }}
        />
      )}
      <div
        className="relative z-10 flex size-8 items-center justify-center rounded-full text-xs font-bold text-white"
        style={{
          background: lit ? 'rgba(0,90,220,1)' : 'rgba(0,90,220,0.15)',
          border: `1px solid ${lit ? 'rgba(80,160,255,0.9)' : 'rgba(0,90,220,0.3)'}`,
          boxShadow: active
            ? '0 0 18px rgba(0,130,255,1), 0 0 40px rgba(0,90,220,0.75), 0 0 70px rgba(0,90,220,0.35)'
            : lit
            ? '0 0 12px rgba(0,90,220,0.85), 0 0 26px rgba(0,90,220,0.4)'
            : 'none',
          transition: 'background 0.5s ease, box-shadow 0.5s ease, border-color 0.5s ease',
        }}
      >
        {step}
      </div>
    </div>
  )
}

function Connector({ lit, direction }: { lit: boolean; direction: 'down' | 'up' }) {
  return (
    <div className="flex justify-center">
      <div
        style={{
          width: '1px',
          height: '22px',
          background: lit
            ? direction === 'down'
              ? 'linear-gradient(180deg, rgba(0,90,220,0.9), rgba(0,90,220,0.55))'
              : 'linear-gradient(180deg, rgba(0,90,220,0.55), rgba(0,90,220,0.9))'
            : 'rgba(0,90,220,0.15)',
          boxShadow: lit ? '0 0 8px rgba(0,90,220,0.55)' : 'none',
          transition: 'background 0.5s ease, box-shadow 0.5s ease',
        }}
      />
    </div>
  )
}

export default function ProcessTimeline() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % steps.length)
    }, 2500)
    return () => clearInterval(id)
  }, [])

  const fillPercent = (active / (steps.length - 1)) * 100

  return (
    <div className="relative mx-auto max-w-5xl">

      {/* ── DESKTOP: zigzag ── */}
      <div className="hidden md:block">

        {/* Top cards — steps 0 and 2 */}
        <div className="grid grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div key={s.step}>
              {i % 2 === 0 ? <StepCard s={s} active={active === i} /> : <div />}
            </div>
          ))}
        </div>

        {/* Connectors from top cards down to nodes */}
        <div className="grid grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.step}>
              {i % 2 === 0
                ? <Connector lit={active >= i} direction="down" />
                : <div />}
            </div>
          ))}
        </div>

        {/* Timeline track + nodes */}
        <div className="relative grid grid-cols-4">
          <div
            className="absolute left-[12.5%] right-[12.5%] top-1/2 -translate-y-1/2"
            style={{ height: '1px', background: 'rgba(0,90,220,0.15)' }}
          >
            <div
              className="absolute left-0 top-0"
              style={{
                height: '2px',
                marginTop: '-0.5px',
                width: `${fillPercent}%`,
                background:
                  'linear-gradient(90deg, rgba(0,80,200,0.35) 0%, rgba(0,110,255,0.75) 55%, rgba(100,185,255,0.95) 85%, rgba(210,235,255,1) 100%)',
                boxShadow:
                  '0 0 14px rgba(0,130,255,0.9), 0 0 32px rgba(0,90,220,0.60), 0 0 60px rgba(0,90,220,0.28)',
                transition: 'width 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {active > 0 && (
                <div
                  className="absolute right-0 top-1/2 size-3 -translate-y-1/2 translate-x-1/2 rounded-full"
                  style={{
                    background: 'rgba(225,242,255,1)',
                    boxShadow:
                      '0 0 8px rgba(150,210,255,1), 0 0 24px rgba(0,150,255,1), 0 0 48px rgba(0,110,255,0.80), 0 0 80px rgba(0,90,220,0.50)',
                  }}
                />
              )}
            </div>
          </div>

          {steps.map((s, i) => (
            <div key={s.step} className="flex justify-center py-3">
              <Node step={s.step} active={active === i} lit={active >= i} />
            </div>
          ))}
        </div>

        {/* Connectors from nodes down to bottom cards */}
        <div className="grid grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.step}>
              {i % 2 === 1
                ? <Connector lit={active >= i} direction="up" />
                : <div />}
            </div>
          ))}
        </div>

        {/* Bottom cards — steps 1 and 3 */}
        <div className="grid grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <div key={s.step}>
              {i % 2 === 1 ? <StepCard s={s} active={active === i} /> : <div />}
            </div>
          ))}
        </div>

      </div>

      {/* ── MOBILE: vertical ── */}
      <div className="md:hidden">
        {steps.map((s, i) => (
          <div key={s.step}>
            {i > 0 && (
              <div className="flex pl-[18px]">
                <div
                  style={{
                    width: '1px',
                    height: '48px',
                    background: active >= i
                      ? 'linear-gradient(180deg, rgba(0,90,220,0.90), rgba(0,90,220,0.65))'
                      : 'rgba(0,90,220,0.15)',
                    boxShadow: active >= i ? '0 0 10px rgba(0,90,220,0.55)' : 'none',
                    transition: 'background 0.5s ease, box-shadow 0.5s ease',
                  }}
                />
              </div>
            )}
            <div className="flex items-start gap-4">
              <div className="mt-0.5 shrink-0">
                <Node step={s.step} active={active === i} lit={active >= i} />
              </div>
              <StepCard s={s} active={active === i} />
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
