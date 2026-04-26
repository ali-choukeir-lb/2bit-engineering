import Link from "next/link";
import { getOptionalUser } from "@/lib/authz";
import { signOut } from "@/lib/auth";

export default async function Nav() {
  const user = await getOptionalUser();
  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="glass-surface sticky top-0 z-50 px-5 py-3">
      <nav className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
        <Link href="/" className="nav-link text-lg tracking-wide">
          2-bit
        </Link>
        <ul className="flex flex-wrap items-center justify-end gap-1 sm:gap-3">
          <li>
            <Link href="/#services" className="nav-link">
              Services
            </Link>
          </li>
          <li>
            <Link href="/#portfolio" className="nav-link">
              Portfolio
            </Link>
          </li>
          <li>
            <Link href="/#pricing" className="nav-link">
              Pricing
            </Link>
          </li>
          <li>
            <Link href="/#faq" className="nav-link">
              FAQ
            </Link>
          </li>
          <li>
            <Link href="/#contact" className="nav-link">
              Contact
            </Link>
          </li>
          {user ? (
            <>
              <li>
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  className="nav-link"
                >
                  {isAdmin ? "Admin" : "Dashboard"}
                </Link>
              </li>
              <li>
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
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
      </nav>
    </header>
  );
}
