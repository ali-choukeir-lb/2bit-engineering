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
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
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
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-10 items-center justify-center rounded-lg border border-[var(--glass-border)] text-on-secondary transition hover:bg-white/5"
      >
        {open ? <CloseIcon /> : <BurgerIcon />}
      </button>

      {open && (
        <>
          <div aria-hidden onClick={close} className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/50 backdrop-blur-sm" />
          <div className="fixed inset-x-0 top-16 z-50 px-4 pt-3">
            <div
              id="mobile-menu-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="glass-card mx-auto max-w-[1200px] overflow-hidden rounded-2xl shadow-xl"
            >
              {/* eyebrow */}
              <div className="border-b border-[var(--glass-border)]/50 px-5 py-3">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-on-secondary/40">Navigation</span>
              </div>

              <nav className="flex flex-col p-3">
                {links.map((l) => {
                  const active = isActive(l);
                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => { l.hash && setHash(l.hash); close(); }}
                      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base font-bold transition-colors hover:bg-white/5 ${active ? "text-[#bfefff]" : "text-on-secondary"}`}
                    >
                      {active && <span className="text-blue-400">/</span>}
                      {l.label}
                    </Link>
                  );
                })}
              </nav>

              {/* auth section */}
              <div className="border-t border-[var(--glass-border)]/50 p-3">
                {account ? (
                  <div className="flex flex-col gap-2">
                    <Link
                      href={account.href}
                      onClick={close}
                      className="btn-ghost w-full justify-center py-2 text-sm"
                    >
                      {account.label}
                    </Link>
                    <form action={signOutAction}>
                      <button type="submit" className="nav-link w-full rounded-xl px-4 py-2 text-center text-sm hover:bg-white/5">
                        Sign out
                      </button>
                    </form>
                  </div>
                ) : (
                  <Link href="/login" onClick={close} className="btn-ghost w-full justify-center py-2 text-sm">
                    Login
                  </Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function BurgerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
