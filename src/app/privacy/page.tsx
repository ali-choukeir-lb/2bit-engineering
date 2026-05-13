import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How 2-bit Engineering collects, uses, and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <section className="relative px-5 py-24 md:py-32">
      <div className="mx-auto max-w-3xl">
        <span className="eyebrow">Legal</span>
        <h1 className="h-display mt-2 text-4xl font-bold md:text-5xl">Privacy Policy</h1>
        <p className="mt-4 text-sm text-on-secondary/60">Last updated: May 2025</p>

        <div className="mt-12 flex flex-col gap-10 text-on-secondary/85 leading-relaxed">
          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Who we are</h2>
            <p>
              2-bit Engineering is a web development studio based in Beirut, Lebanon. We build
              marketing sites, dashboards, and custom web applications. You can reach us at{" "}
              <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                2BitEngineering@gmail.com
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">What data we collect</h2>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Contact form</strong> — your name, email address, and message when you
                reach out through the site.
              </li>
              <li>
                <strong>Newsletter subscription</strong> — your email address when you subscribe
                to updates.
              </li>
              <li>
                <strong>Account registration</strong> — your name, email address, and a hashed
                password if you create an account.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">How we use it</h2>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li>To respond to your inquiry or project request.</li>
              <li>To send you the occasional update or case study you subscribed to.</li>
              <li>To provide access to your account if you registered.</li>
            </ul>
            <p className="mt-3">
              We do not sell, rent, or share your personal data with third parties for marketing
              purposes.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">How we store it</h2>
            <p>
              Data is stored in a PostgreSQL database hosted on a private server. Passwords are
              hashed using bcrypt and never stored in plain text. Email is sent via Gmail SMTP
              using an app-specific password.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Your rights</h2>
            <p>
              You can request access to, correction of, or deletion of your personal data at any
              time. To unsubscribe from the newsletter or delete your account, reply to any email
              we&apos;ve sent you or contact us directly at{" "}
              <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                2BitEngineering@gmail.com
              </a>
              . We will action your request within 7 days.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Cookies</h2>
            <p>
              This site uses a single session cookie to keep you logged in if you have an account.
              No tracking, analytics, or advertising cookies are used.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Changes</h2>
            <p>
              If we make material changes to this policy we will update the date at the top of
              this page. Continued use of the site after changes constitutes acceptance.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
