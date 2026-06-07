"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string; hash?: string | null };

type Props = {
  links: NavLink[];
  account: { href: string; label: string } | null;
  signOutAction: () => Promise<void>;
};

export default function MobileMenu({ links, account, signOutAction }: Props) {
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    setHash(window.location.hash.replace("#", ""));
    const onHash = () => setHash(window.location.hash.replace("#", ""));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  function isActive(l: NavLink) {
    if (!l.hash) return pathname === l.href;
    return pathname === "/" && hash === l.hash;
  }

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-10 items-center justify-center rounded-lg border border-[rgba(120,180,255,0.35)] text-on-secondary transition hover:border-[rgba(120,180,255,0.65)] hover:bg-[rgba(0,90,220,0.10)]"
        style={{ boxShadow: open ? "0 0 14px rgba(0,90,220,0.30)" : "none", transition: "box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease" }}
      >
        <span className={`hamburger ${open ? "hamburger--open" : ""}`} aria-hidden>
          <span />
          <span />
          <span />
        </span>
      </button>

      {/* dropdown panel */}
      <div
        aria-hidden={!open}
        className="fixed right-4 top-[68px] z-50 w-64"
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        <div
          style={{
            background: "linear-gradient(160deg, rgba(0,20,55,0.98) 0%, rgba(4,10,22,1) 100%)",
            border: "1px solid rgba(0,90,220,0.30)",
            borderRadius: "18px",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            transform: open ? "translateY(0) scale(1)" : "translateY(-10px) scale(0.97)",
            opacity: open ? 1 : 0,
            transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1), opacity 0.2s ease",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(120,180,255,0.06), 0 0 40px rgba(0,90,220,0.12)",
            overflow: "hidden",
          }}
        >
          {/* nav links */}
          <nav className="flex flex-col py-3">
            {links.map((l, i) => {
              const active = isActive(l);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => { l.hash && setHash(l.hash); close(); }}
                  className="mobile-nav-link relative flex items-center px-5 py-3 text-sm font-bold transition-colors hover:bg-[rgba(0,90,220,0.10)]"
                  style={{
                    color: active ? "#b0ccff" : "var(--on-secondary)",
                    opacity: open ? 1 : 0,
                    transform: open ? "translateX(0)" : "translateX(-8px)",
                    transition: `opacity 0.2s ease ${i * 35}ms, transform 0.2s ease ${i * 35}ms, color 0.15s`,
                  }}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full"
                      style={{ background: "var(--primary-color)", boxShadow: "0 0 8px var(--primary-color)" }}
                    />
                  )}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* bottom CTAs */}
          <div
            className="flex flex-col gap-2 p-3"
            style={{ borderTop: "1px solid var(--glass-border)" }}
          >
            <Link
              href="/#contact"
              onClick={close}
              className="btn-glass btn-trace w-full justify-center py-2.5 text-sm"
              style={{
                opacity: open ? 1 : 0,
                transition: `opacity 0.2s ease ${links.length * 35 + 40}ms`,
              }}
            >
              <span style={{
                background: "linear-gradient(90deg, #ffffff 0%, #b0ccff 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}>
                Start a project
              </span>
            </Link>

            {account && (
              <div className="flex gap-2">
                <Link href={account.href} onClick={close} className="btn-ghost flex-1 justify-center py-2 text-sm">
                  {account.label}
                </Link>
                <form action={signOutAction} className="flex-1">
                  <button type="submit" className="w-full rounded-xl px-4 py-2 text-center text-sm text-on-secondary/60 transition hover:text-on-secondary">
                    Sign out
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* backdrop */}
      <div
        aria-hidden
        onClick={close}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 40,
          background: "rgba(0,0,0,0.4)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.25s ease",
        }}
      />

      <style>{`
        .hamburger { display: flex; flex-direction: column; gap: 5px; width: 20px; }
        .hamburger span { display: block; height: 2px; background: currentColor; border-radius: 2px; transition: transform 0.3s ease, opacity 0.3s ease; transform-origin: center; }
        .hamburger span:nth-child(2) { width: 14px; }
        .hamburger--open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .hamburger--open span:nth-child(2) { opacity: 0; }
        .hamburger--open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
        .mobile-nav-link { transition: color 0.2s ease, text-shadow 0.2s ease, background 0.2s ease; }
        .mobile-nav-link:hover { color: #b0ccff; text-shadow: 0 0 6px rgba(0,119,255,0.85), 0 0 14px rgba(0,119,255,0.85); }
      `}</style>
    </>
  );
}
