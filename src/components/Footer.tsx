import Link from "next/link";
import { prisma } from "@/lib/prisma";

const founders = [
  { name: "Ali Shoukeir", role: "Co-founder" },
  { name: "Mohamad Hraibi", role: "Co-founder" },
];

const SOCIAL_ICONS: Record<string, () => React.JSX.Element> = {
  LinkedIn: LinkedInIcon,
  Instagram: InstagramIcon,
};

export default async function Footer() {
  const year = new Date().getFullYear();

  const rows = await prisma.siteSetting.findMany({
    where: {
      id: {
        in: [
          "contact.email", "contact.phone", "contact.location",
          "social.linkedin", "social.instagram",
        ],
      },
    },
  });
  const get = (key: string, fallback = "") =>
    rows.find((r) => r.id === key)?.value ?? fallback;
  const contact = {
    email: get("contact.email", "2BitEngineering@gmail.com"),
    phone: get("contact.phone", "+961 70 633 184"),
    location: get("contact.location", "Beirut, Lebanon"),
  };
  const socialHrefs = {
    LinkedIn: get("social.linkedin"),
    Instagram: get("social.instagram"),
  };

  return (
    <footer
      className="glass-footer mt-24"
      style={{
        borderTop: "1px solid rgba(0,90,220,0.55)",
        boxShadow:
          "0 -1px 0 rgba(0,90,220,0.10) inset, 0 -10px 48px rgba(0,90,220,0.18), 0 -3px 16px rgba(0,90,220,0.12)",
      }}
    >
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">

          {/* Brand + socials */}
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-tight text-on-secondary"
            >
              2-Bit Engineering
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-on-secondary/70">
              Web solutions built from the bits up. Marketing sites, dashboards,
              and custom apps — production-ready, fully owned by you.
            </p>

            <ul className="mt-6 flex gap-3">
              {(Object.entries(socialHrefs) as [string, string][])
                .filter(([, href]) => href)
                .map(([label, href]) => {
                  const Icon = SOCIAL_ICONS[label];
                  return (
                    <li key={label}>
                      <a
                        href={href}
                        aria-label={label}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex size-11 items-center justify-center rounded-full transition-all duration-300 hover:border-[rgba(0,90,220,0.75)] hover:bg-[rgba(0,90,220,0.18)] hover:shadow-[0_0_18px_rgba(0,90,220,0.65),0_0_36px_rgba(0,90,220,0.28)]"
                        style={{
                          background: "rgba(0,90,220,0.08)",
                          border: "1px solid rgba(0,90,220,0.30)",
                        }}
                      >
                        <span className="text-on-secondary/70 transition-colors duration-300 group-hover:text-[#b0ccff]">
                          <Icon />
                        </span>
                      </a>
                    </li>
                  );
                })}
            </ul>
          </div>

          {/* Founders */}
          <div>
            <h3
              className="mb-4 text-xs font-bold uppercase tracking-wider"
              style={{ color: "#7aabff" }}
            >
              Founders
            </h3>
            <ul className="flex flex-col gap-4 text-sm">
              {founders.map((f) => (
                <li key={f.name} className="inline-flex items-center gap-3">
                  <ContactBadge>
                    <PersonIcon />
                  </ContactBadge>
                  <span className="flex flex-col leading-tight">
                    <span className="font-medium text-on-secondary">{f.name}</span>
                    <span className="text-xs text-on-secondary/55">{f.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3
              className="mb-4 text-xs font-bold uppercase tracking-wider"
              style={{ color: "#7aabff" }}
            >
              Contact
            </h3>
            <ul className="flex flex-col gap-4 text-sm">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="group inline-flex items-center gap-3 text-on-secondary/75 transition-colors duration-200 hover:text-on-secondary"
                >
                  <ContactBadge>
                    <MailIcon />
                  </ContactBadge>
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  className="group inline-flex items-center gap-3 text-on-secondary/75 transition-colors duration-200 hover:text-on-secondary"
                >
                  <ContactBadge>
                    <PhoneIcon />
                  </ContactBadge>
                  {contact.phone}
                </a>
              </li>
              <li className="inline-flex items-center gap-3 text-on-secondary/75">
                <ContactBadge>
                  <PinIcon />
                </ContactBadge>
                {contact.location}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-12 flex flex-col items-center gap-3 pt-6 text-xs text-on-secondary/50 sm:flex-row sm:justify-between"
          style={{ borderTop: "1px solid rgba(0,90,220,0.18)" }}
        >
          <span>&copy; {year} 2-Bit Engineering. All rights reserved.</span>
          <nav className="flex gap-5">
            <Link href="/about" className="transition-colors duration-200 hover:text-on-secondary">About</Link>
            <Link href="/privacy" className="transition-colors duration-200 hover:text-on-secondary">Privacy Policy</Link>
            <Link href="/terms" className="transition-colors duration-200 hover:text-on-secondary">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function ContactBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full"
      style={{
        background: "rgba(0,90,220,0.10)",
        border: "1px solid rgba(0,90,220,0.28)",
        color: "var(--primary-color)",
      }}
    >
      {children}
    </span>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5V9h3v10zM6.5 7.7a1.7 1.7 0 110-3.4 1.7 1.7 0 010 3.4zM19 19h-3v-5.3c0-1.3-.5-2.1-1.6-2.1-.9 0-1.4.6-1.6 1.2-.1.2-.1.5-.1.7V19h-3V9h3v1.4c.4-.6 1.1-1.6 2.7-1.6 2 0 3.5 1.3 3.5 4.1V19z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}
