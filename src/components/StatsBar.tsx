"use client";

import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 20, suffix: "+", label: "Projects delivered" },
  { value: 15, suffix: "+", label: "Happy clients" },
  { value: 100, suffix: "%", label: "On-time delivery" },
  { value: 3, suffix: "+", label: "Countries served" },
];

function useCountUp(target: number, duration: number, active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setCount(target);
    };
    requestAnimationFrame(step);
  }, [active, target, duration]);
  return count;
}

function StatItem({
  value,
  suffix,
  label,
  active,
}: {
  value: number;
  suffix: string;
  label: string;
  active: boolean;
}) {
  const count = useCountUp(value, 1400, active);
  return (
    <div className="flex flex-col items-center gap-2 px-8 py-4">
      <span
        className="h-display text-5xl font-bold md:text-6xl"
        style={{
          color: "#fff",
          textShadow:
            "0 0 24px rgba(0,90,220,0.9), 0 0 48px rgba(0,90,220,0.45)",
        }}
      >
        {count}
        {suffix}
      </span>
      <span className="text-xs font-semibold uppercase tracking-widest text-on-secondary/60">
        {label}
      </span>
    </div>
  );
}

export default function StatsBar() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative px-5 py-6">
      <div className="mx-auto max-w-4xl">
        <div
          className="grid grid-cols-2 gap-px md:grid-cols-4"
          style={{
            background: "rgba(0,90,220,0.15)",
            borderRadius: "16px",
            border: "1px solid rgba(0,90,220,0.2)",
            boxShadow: "0 0 40px rgba(0,90,220,0.08)",
            overflow: "hidden",
          }}
        >
          {stats.map((s, i) => (
            <div
              key={i}
              style={{ background: "var(--page-bg)" }}
            >
              <StatItem {...s} active={active} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
