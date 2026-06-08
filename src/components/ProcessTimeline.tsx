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

function Badge({ step, lit }: { step: string; lit: boolean }) {
  return (
    <div
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
      style={{
        background: lit ? 'var(--primary-color)' : 'rgba(0,90,220,0.15)',
        border: `1px solid ${lit ? 'rgba(0,90,220,0.9)' : 'rgba(0,90,220,0.35)'}`,
        boxShadow: lit ? '0 0 14px rgba(0,90,220,0.7), 0 0 28px rgba(0,90,220,0.35)' : 'none',
        transition: 'background 0.5s ease, box-shadow 0.5s ease, border-color 0.5s ease',
      }}
    >
      {step}
    </div>
  )
}

function StepCard({ s, active }: { s: (typeof steps)[number]; active: boolean }) {
  return (
    <div
      className="glass-card flex h-full flex-col gap-2 rounded-2xl p-6 transition-all duration-500"
      style={{
        borderColor: active ? 'rgba(0,90,220,0.60)' : 'rgba(0,119,255,0.28)',
        boxShadow: active
          ? '0 0 0 1px rgba(0,90,220,0.20) inset, 0 0 28px rgba(0,90,220,0.22), 0 8px 24px rgba(0,0,0,0.4)'
          : '0 12px 30px rgba(0,0,0,0.4)',
      }}
    >
      <h3
        className="text-lg font-bold transition-colors duration-500"
        style={{ color: active ? '#b0ccff' : 'var(--on-secondary)' }}
      >
        {s.title}
      </h3>
      <p className="text-sm leading-relaxed text-on-secondary/75">{s.body}</p>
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

      {/* ── DESKTOP ── */}
      <div className="hidden md:block">

        {/* Timeline bar */}
        <div className="relative mb-10 grid grid-cols-4">
          {/* Dim track base */}
          <div
            className="absolute left-[12.5%] right-[12.5%] top-4"
            style={{ height: '1px', background: 'rgba(0,90,220,0.18)' }}
          >
            {/* Expanding glow beam */}
            <div
              className="absolute left-0 top-0"
              style={{
                height: '2px',
                marginTop: '-0.5px',
                width: `${fillPercent}%`,
                background:
                  'linear-gradient(90deg, rgba(0,90,220,0.45) 0%, rgba(0,90,220,0.85) 70%, rgba(80,160,255,1) 100%)',
                boxShadow: '0 0 10px rgba(0,90,220,0.55), 0 0 24px rgba(0,90,220,0.25)',
                transition: 'width 0.75s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {/* Bright front edge dot */}
              {active > 0 && (
                <div
                  className="absolute right-0 top-1/2 size-2.5 -translate-y-1/2 translate-x-1/2 rounded-full"
                  style={{
                    background: 'rgba(190,225,255,1)',
                    boxShadow:
                      '0 0 6px rgba(120,190,255,1), 0 0 18px rgba(0,120,255,0.95), 0 0 36px rgba(0,90,220,0.65)',
                  }}
                />
              )}
            </div>
          </div>

          {/* Step nodes */}
          {steps.map((s, i) => {
            const lit = active >= i
            return (
              <div key={s.step} className="flex flex-col items-center gap-3">
                <div
                  className="relative z-10 flex size-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{
                    background: lit ? 'rgba(0,90,220,1)' : 'rgba(0,90,220,0.15)',
                    border: `1px solid ${lit ? 'rgba(80,160,255,0.9)' : 'rgba(0,90,220,0.3)'}`,
                    boxShadow: lit
                      ? '0 0 12px rgba(0,90,220,0.85), 0 0 26px rgba(0,90,220,0.4)'
                      : 'none',
                    transition: 'background 0.5s ease, box-shadow 0.5s ease, border-color 0.5s ease',
                  }}
                >
                  {s.step}
                </div>
              </div>
            )
          })}
        </div>

        {/* Cards row */}
        <div className="grid grid-cols-4 gap-5">
          {steps.map((s, i) => (
            <StepCard key={s.step} s={s} active={active === i} />
          ))}
        </div>
      </div>

      {/* ── MOBILE: vertical badge-left layout ── */}
      <div className="md:hidden">
        {steps.map((s, i) => (
          <div key={s.step}>
            {i > 0 && (
              <div className="flex pl-[18px]">
                <div
                  style={{
                    width: '1px',
                    height: '48px',
                    background:
                      active >= i
                        ? 'linear-gradient(180deg, rgba(0,90,220,0.90), rgba(0,90,220,0.65))'
                        : 'rgba(0,90,220,0.18)',
                    boxShadow: active >= i ? '0 0 10px rgba(0,90,220,0.55)' : 'none',
                    transition: 'background 0.5s ease, box-shadow 0.5s ease',
                  }}
                />
              </div>
            )}
            <div className="flex items-start gap-4">
              <div className="mt-0.5 shrink-0">
                <Badge step={s.step} lit={active === i} />
              </div>
              <StepCard s={s} active={active === i} />
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
