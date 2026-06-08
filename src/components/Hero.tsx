import Link from "next/link";
import CircuitBoard from "@/components/ui/CircuitBoardLazy";

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden px-5 py-10 text-center">
      <CircuitBoard />
      <div aria-hidden className="grid-backdrop pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[640px] w-[640px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(0,90,220,0.30), transparent 60%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-160px] right-[-120px] h-[420px] w-[420px] rounded-full opacity-20 blur-3xl md:opacity-50"
        style={{ background: "radial-gradient(circle, rgba(159,231,255,0.18), transparent 60%)" }}
      />

<div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        <span className="eyebrow [&::before]:hidden" style={{ color: "#e0f5ff", textShadow: "0 1px 8px rgba(6,13,26,0.9), 0 0 20px rgba(6,13,26,0.7)" }}>Web · Backend · Cloud</span>
        <h1 className="h-display text-5xl font-bold leading-[1.08] md:text-6xl lg:text-7xl">
          Building solutions
          <br />
          from the BITS up.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-on-secondary/85 md:text-lg">
          2 Bit Engineering ships production-ready web, API, and design work for
          businesses that need to move fast without skipping the fundamentals.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="#contact" className="btn-glass btn-trace">
            Start your project
          </Link>
          <Link
            href="#services"
            className="btn-ghost group inline-flex items-center gap-2"
            style={{
              borderColor: "rgba(120,180,255,0.55)",
              boxShadow: "0 0 14px rgba(120,180,255,0.10)",
            }}
          >
            View services
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
