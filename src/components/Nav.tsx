import Link from "next/link";
import { getOptionalUser } from "@/lib/authz";
import { signOut } from "@/lib/auth";
import MobileMenu from "@/components/MobileMenu";
import LogoLink from "@/components/LogoLink";
import NavLinks from "@/components/NavLinks";

const links = [
  { href: "/#services", label: "Services", hash: "services" },
  { href: "/#portfolio", label: "Portfolio", hash: "portfolio" },
  { href: "/#pricing", label: "Pricing", hash: "pricing" },
  { href: "/marketplace", label: "Marketplace", hash: null },
  { href: "/about", label: "About", hash: null },
  { href: "/#faq", label: "FAQ", hash: "faq" },
  { href: "/#contact", label: "Contact", hash: "contact" },
];

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/" });
}

export default async function Nav() {
  const user = await getOptionalUser();
  const isAdmin = user?.role === "ADMIN";
  const accountHref = isAdmin ? "/admin" : "/dashboard";
  const accountLabel = isAdmin ? "Admin" : "Dashboard";

  return (
    <header className="glass-surface sticky top-0 z-50 px-5 py-3">
      <nav className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 lg:grid lg:grid-cols-[auto_1fr_auto]">
        <LogoLink />

        <ul className="mx-auto hidden w-fit items-center gap-1 rounded-full border border-[rgba(159,231,255,0.55)] bg-[rgba(14,143,207,0.07)] px-3 py-1 lg:flex" style={{ boxShadow: "0 0 0 1px rgba(14,143,207,0.15) inset, 0 0 0 1px rgba(159,231,255,0.35), 0 4px 16px rgba(0,0,0,0.4)" }}>
          <NavLinks />
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link href={accountHref} className="btn-ghost px-4 py-1.5 text-sm">
                {accountLabel}
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="nav-link text-sm">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn-ghost px-4 py-1.5 text-sm">
              Login
            </Link>
          )}
        </div>

        <div className="lg:hidden">
          <MobileMenu
            links={links}
            account={user ? { href: accountHref, label: accountLabel } : null}
            signOutAction={signOutAction}
          />
        </div>
      </nav>
    </header>
  );
}
