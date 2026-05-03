import Link from "next/link";
import { getOptionalUser } from "@/lib/authz";
import { signOut } from "@/lib/auth";
import MobileMenu from "@/components/MobileMenu";
import Logo from "@/components/Logo";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#portfolio", label: "Portfolio" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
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
      <nav className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
        <Link href="/" className="flex-shrink-0">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-3 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="nav-link">
                {l.label}
              </Link>
            </li>
          ))}
          {user ? (
            <>
              <li>
                <Link href={accountHref} className="nav-link">
                  {accountLabel}
                </Link>
              </li>
              <li>
                <form action={signOutAction}>
                  <button type="submit" className="nav-link">
                    Sign out
                  </button>
                </form>
              </li>
            </>
          ) : (
            <li>
              <Link href="/login" className="nav-link">
                Login
              </Link>
            </li>
          )}
        </ul>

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
