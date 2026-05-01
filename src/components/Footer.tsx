import Link from "next/link";

const contact = {
  email: "2BitEngineering@gmail.com",
  phone: "+961 70 633 184",
  location: "Beirut, Lebanon",
};

const founders = [
  { name: "Ali Shoukeir", role: "Co-founder" },
  { name: "Mohamad Hraibi", role: "Co-founder" },
];

const socials = [
  { label: "GitHub", href: "#", icon: GitHubIcon },
  { label: "LinkedIn", href: "#", icon: LinkedInIcon },
  { label: "X", href: "#", icon: XIcon },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="glass-footer mt-24">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
          <div>
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-tight text-on-secondary glow-text"
            >
              2-bit Engineering
            </Link>
            <p className="mt-3 text-sm text-on-secondary/75">
              Web solutions built from the bits up. Marketing sites, dashboards,
              and custom apps — production-ready, fully owned by you.
            </p>

            <ul className="mt-5 flex gap-3">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--glass-border)] text-on-secondary/80 transition hover:bg-white/5 hover:text-on-secondary"
                    >
                      <Icon />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-on-secondary/60">
              Founders
            </h3>
            <ul className="flex flex-col gap-3 text-sm text-on-secondary/85">
              {founders.map((f) => (
                <li key={f.name} className="inline-flex items-center gap-3">
                  <ContactBadge>
                    <PersonIcon />
                  </ContactBadge>
                  <span className="flex flex-col leading-tight">
                    <span className="text-on-secondary">{f.name}</span>
                    <span className="text-xs text-on-secondary/60">{f.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="flex flex-col gap-3 text-sm text-on-secondary/85">
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-3 transition hover:text-on-secondary"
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
                className="inline-flex items-center gap-3 transition hover:text-on-secondary"
              >
                <ContactBadge>
                  <PhoneIcon />
                </ContactBadge>
                {contact.phone}
              </a>
            </li>
            <li className="inline-flex items-center gap-3">
              <ContactBadge>
                <PinIcon />
              </ContactBadge>
              {contact.location}
            </li>
          </ul>
        </div>

        <div className="mt-12 border-t border-[var(--glass-border)]/60 pt-6 text-center text-xs text-on-secondary/65">
          &copy; {year} 2-bit Engineering. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

function ContactBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] text-on-secondary/80">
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

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2.9-.3 2-.4 3-.4s2.1.1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5V9h3v10zM6.5 7.7a1.7 1.7 0 110-3.4 1.7 1.7 0 010 3.4zM19 19h-3v-5.3c0-1.3-.5-2.1-1.6-2.1-.9 0-1.4.6-1.6 1.2-.1.2-.1.5-.1.7V19h-3V9h3v1.4c.4-.6 1.1-1.6 2.7-1.6 2 0 3.5 1.3 3.5 4.1V19z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M18.244 2H21l-6.52 7.45L22 22h-6.844l-4.79-6.26L4.8 22H2.04l6.97-7.96L2 2h6.96l4.33 5.72L18.244 2zm-1.2 18h1.66L7.05 4H5.3l11.744 16z" />
    </svg>
  );
}
