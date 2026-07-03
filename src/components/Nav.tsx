import Link from "next/link";
import { getOptionalUser } from "@/lib/authz";
import { signOut } from "@/lib/auth";
import MobileMenu from "@/components/MobileMenu";
import LogoLink from "@/components/LogoLink";
import NavLinks from "@/components/NavLinks";
import NavScrollWrapper from "@/components/NavScrollWrapper";
import ContactNavButton from "@/components/ContactNavButton";

const links = [
  { href: "/#services", label: "Services", hash: "services" },
  { href: "/#portfolio", label: "Portfolio", hash: "portfolio" },
  { href: "/#pricing", label: "Pricing", hash: "pricing" },
  { href: "/#menus", label: "Menus", hash: "menus" },
  { href: "/marketplace", label: "Marketplace", hash: null },
  { href: "/about", label: "About", hash: null },
  { href: "/#faq", label: "FAQ", hash: "faq" },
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
    <NavScrollWrapper>
      <nav
        className="flex w-full max-w-[1000px] items-center justify-between gap-4 px-5 py-2.5 lg:grid lg:grid-cols-[auto_1fr_auto]"
        style={{
          borderRadius: "9999px",
          background: "linear-gradient(160deg, rgba(0, 20, 55, 0.92) 0%, rgba(2, 8, 22, 0.97) 100%)",
          border: "1px solid rgba(0, 90, 220, 0.55)",
          boxShadow: "0 0 0 1px rgba(0,90,220,0.12) inset, 0 0 22px rgba(0,90,220,0.28), 0 4px 20px rgba(0,0,0,0.50)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <LogoLink />

        <ul className="mx-auto hidden w-fit items-center gap-1 lg:flex">
          <NavLinks />
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <ContactNavButton />
          {user && (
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
    </NavScrollWrapper>
  );
}
