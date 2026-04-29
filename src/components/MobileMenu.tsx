"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type NavLink = { href: string; label: string };

type Props = {
  links: NavLink[];
  account: { href: string; label: string } | null;
  signOutAction: () => Promise<void>;
};

export default function MobileMenu({ links, account, signOutAction }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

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
          <div
            aria-hidden
            onClick={close}
            className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/50 backdrop-blur-sm"
          />
          <div className="fixed inset-x-0 top-16 z-50 px-4 pt-3">
            <div
              id="mobile-menu-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="glass-card mx-auto max-w-[1200px] rounded-2xl p-3 shadow-xl"
            >
              <nav className="flex flex-col">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={close}
                    className="nav-link block rounded-xl px-4 py-3 text-base hover:bg-white/5"
                  >
                    {l.label}
                  </Link>
                ))}

                <div className="mt-2 border-t border-[var(--glass-border)]/60 pt-2">
                  {account ? (
                    <>
                      <Link
                        href={account.href}
                        onClick={close}
                        className="nav-link block rounded-xl px-4 py-3 text-base hover:bg-white/5"
                      >
                        {account.label}
                      </Link>
                      <form action={signOutAction}>
                        <button
                          type="submit"
                          className="nav-link block w-full rounded-xl px-4 py-3 text-left text-base hover:bg-white/5"
                        >
                          Sign out
                        </button>
                      </form>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={close}
                      className="nav-link block rounded-xl px-4 py-3 text-base hover:bg-white/5"
                    >
                      Login
                    </Link>
                  )}
                </div>
              </nav>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function BurgerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
