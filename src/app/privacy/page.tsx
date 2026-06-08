import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | 2-Bit Engineering",
  description: "How 2-Bit Engineering collects, uses, protects, and handles your personal data.",
};

export default function PrivacyPage() {
  return (
    <section className="relative px-5 py-24 md:py-32">
      <div className="mx-auto max-w-3xl">
        <span className="eyebrow">Legal</span>
        <h1 className="h-display mt-2 text-4xl font-bold md:text-5xl">Privacy Policy</h1>
        <p className="mt-4 text-sm text-on-secondary/60">Effective date: June 1, 2026 &nbsp;·&nbsp; Last updated: June 8, 2026</p>

        <div className="mt-12 flex flex-col gap-10 text-on-secondary/85 leading-relaxed">

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">1. Introduction</h2>
            <p>
              2-Bit Engineering (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;)
              is committed to protecting your privacy. This Privacy Policy explains what personal data we
              collect, why we collect it, how we use and protect it, and what rights you have in relation
              to it.
            </p>
            <p className="mt-3">
              This Policy applies to all personal data we process through our website (
              <a href="https://2bitengineering.com" className="text-primary underline">2bitengineering.com</a>
              ), any accounts you create with us, and any communications you have with us in connection
              with our services.
            </p>
            <p className="mt-3">
              By using our website or services you acknowledge that you have read and understood this
              Policy. If you do not agree, please discontinue use of our website and services.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">2. Data Controller</h2>
            <p>
              For the purposes of applicable data protection laws (including, where applicable, the EU
              General Data Protection Regulation &ldquo;GDPR&rdquo;), the data controller is:
            </p>
            <ul className="mt-3 flex flex-col gap-1">
              <li><strong>2-Bit Engineering</strong></li>
              <li>Beirut, Lebanon</li>
              <li>
                Email:{" "}
                <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                  2BitEngineering@gmail.com
                </a>
              </li>
              <li>Phone: +961 70 633 184</li>
            </ul>
            <p className="mt-3">
              If you are located in the European Economic Area (EEA), we process your personal data
              under Article 6 of the GDPR as set out in Section 5 below.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">3. Information We Collect</h2>
            <p>We collect and process the following categories of personal data:</p>

            <h3 className="mt-5 mb-2 font-semibold text-on-secondary">3.1 Information You Provide Directly</h3>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Contact and inquiry data</strong> — your name, email address, phone number (if
                provided), company name (if applicable), and the content of any message you send via our
                contact form or direct email.
              </li>
              <li>
                <strong>Account registration data</strong> — your name, email address, and a hashed
                password when you create an account on our platform.
              </li>
              <li>
                <strong>Project and billing data</strong> — information you provide during a project
                engagement, including business details, project specifications, and payment-related
                information. Note: we do not directly process or store credit card numbers; all payment
                processing is handled by our payment providers.
              </li>
            </ul>

            <h3 className="mt-5 mb-2 font-semibold text-on-secondary">3.2 Information Collected Automatically</h3>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Server logs</strong> — your IP address, browser type and version, operating
                system, referring URLs, pages visited, and timestamps. These are retained in server
                logs for up to 90 days for security and debugging purposes.
              </li>
              <li>
                <strong>Session data</strong> — a single, strictly necessary session cookie is set when
                you log into your account to maintain your authenticated session. No tracking or
                advertising cookies are used.
              </li>
            </ul>

            <h3 className="mt-5 mb-2 font-semibold text-on-secondary">3.3 Information We Do Not Collect</h3>
            <p>
              We do not collect sensitive personal data (such as health, racial or ethnic origin,
              political opinions, or biometric data). We do not collect data from children under 18.
              We do not run advertising networks or sell data to third parties.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">4. How We Collect Information</h2>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li><strong>Directly from you</strong> when you fill in our contact form, register an account, or communicate with us by email or phone.</li>
              <li><strong>Automatically</strong> through our web server and session infrastructure when you browse our website.</li>
              <li><strong>From third parties</strong> only to the extent you authorise a third-party authentication provider (e.g., OAuth/social login) in the future; any such integration will be described in an update to this Policy.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">5. Legal Basis for Processing (GDPR)</h2>
            <p>
              Where the GDPR or equivalent data protection law applies, we rely on the following legal
              bases for processing your personal data:
            </p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Contractual necessity (Art. 6(1)(b) GDPR)</strong> — processing your name,
                email, and project data to fulfil our agreement with you, including managing your account
                and delivering our services.
              </li>
              <li>
                <strong>Legitimate interests (Art. 6(1)(f) GDPR)</strong> — processing server logs for
                security monitoring, fraud prevention, and improving our website, where these interests
                are not overridden by your rights.
              </li>
              <li>
                <strong>Consent (Art. 6(1)(a) GDPR)</strong> — where we ask for and you provide
                consent for optional processing, such as subscribing to updates or newsletters. You may
                withdraw consent at any time without affecting the lawfulness of prior processing.
              </li>
              <li>
                <strong>Legal obligation (Art. 6(1)(c) GDPR)</strong> — where we are required to
                retain or disclose data to comply with applicable law (e.g., tax records, court orders).
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">6. How We Use Your Information</h2>
            <p>We use the personal data we collect for the following purposes:</p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li>To respond to your inquiries and project requests in a timely manner.</li>
              <li>To establish, manage, and deliver your project engagement, including communications, feedback rounds, and delivery.</li>
              <li>To create and maintain your account and provide access to account-related features.</li>
              <li>To issue invoices and process payments.</li>
              <li>To send transactional communications (e.g., project updates, invoice notifications, password resets). These are not marketing emails and are required for the performance of our agreement.</li>
              <li>To monitor and maintain the security and integrity of our systems.</li>
              <li>To comply with legal and regulatory obligations.</li>
              <li>To improve our website and services based on aggregated, anonymised usage data.</li>
            </ul>
            <p className="mt-3">
              We will not use your personal data for automated decision-making or profiling that produces
              legal or similarly significant effects without your explicit consent.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">7. Disclosure of Information</h2>
            <p>
              We do not sell, rent, or trade your personal data. We may share your data only in the
              following limited circumstances:
            </p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Service providers</strong> — we may share data with trusted third-party service
                providers (e.g., email delivery, cloud hosting, payment processors) who process data
                solely on our behalf and under contractual obligations of confidentiality and security
                at least as protective as this Policy.
              </li>
              <li>
                <strong>Legal requirements</strong> — we may disclose data if required to do so by law,
                regulation, legal process, or governmental authority, or where necessary to protect the
                rights, property, or safety of 2-Bit Engineering, our clients, or the public.
              </li>
              <li>
                <strong>Business transfers</strong> — in the event of a merger, acquisition, or sale of
                all or substantially all of our assets, your data may be transferred to the successor
                entity. We will notify you of any such transfer and any choices you may have.
              </li>
              <li>
                <strong>With your consent</strong> — in any other case, only with your explicit prior
                consent.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">8. Data Retention</h2>
            <p>We retain personal data only as long as necessary for the purposes described in this Policy:</p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li><strong>Account data</strong> — retained for the lifetime of your account and deleted within 30 days of an account deletion request.</li>
              <li><strong>Contact and inquiry data</strong> — retained for up to 2 years from the date of your last interaction unless you request earlier deletion.</li>
              <li><strong>Project and billing data</strong> — retained for 7 years from the project completion date to comply with Lebanese accounting and tax record requirements.</li>
              <li><strong>Server logs</strong> — retained for up to 90 days, after which they are automatically purged.</li>
              <li><strong>Session cookies</strong> — expire at the end of your browser session or after 30 days, whichever is shorter.</li>
            </ul>
            <p className="mt-3">
              After applicable retention periods expire, data is securely deleted or anonymised so it can
              no longer be associated with you.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">9. Data Security</h2>
            <p>
              We implement appropriate technical and organisational measures to protect your personal data
              against unauthorised access, loss, alteration, disclosure, or destruction, including:
            </p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li>All data is transmitted over TLS (HTTPS) — we do not transmit personal data over unencrypted connections.</li>
              <li>Passwords are hashed using bcrypt with appropriate cost factors and are never stored in plain text.</li>
              <li>Our database is hosted on a private server not exposed to the public internet.</li>
              <li>Access to production data is restricted to authorised personnel only on a need-to-know basis.</li>
              <li>We apply software security patches promptly and conduct periodic security reviews.</li>
            </ul>
            <p className="mt-3">
              No method of transmission or storage is 100% secure. While we strive to use commercially
              acceptable means to protect your data, we cannot guarantee absolute security. In the event
              of a data breach that poses a risk to your rights and freedoms, we will notify you and any
              applicable supervisory authorities as required by law, without undue delay.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">10. International Data Transfers</h2>
            <p>
              Your data is primarily stored and processed in Lebanon. If we engage third-party service
              providers located outside Lebanon (e.g., cloud infrastructure providers), your data may
              be transferred to and processed in other countries, which may have different data
              protection laws than your country of residence.
            </p>
            <p className="mt-3">
              Where we transfer personal data of EEA residents outside the EEA, we do so only when
              adequate safeguards are in place, such as Standard Contractual Clauses approved by the
              European Commission, or other lawful transfer mechanisms under the GDPR.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">11. Your Rights</h2>
            <p>
              Depending on your location and applicable law, you may have the following rights regarding
              your personal data:
            </p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li><strong>Right of access</strong> — the right to request a copy of the personal data we hold about you.</li>
              <li><strong>Right to rectification</strong> — the right to request correction of inaccurate or incomplete data.</li>
              <li><strong>Right to erasure</strong> — the right to request deletion of your personal data where there is no compelling reason for us to continue processing it (&ldquo;right to be forgotten&rdquo;).</li>
              <li><strong>Right to restriction of processing</strong> — the right to request that we restrict how we use your data in certain circumstances.</li>
              <li><strong>Right to data portability</strong> — the right to receive your personal data in a structured, machine-readable format and to transmit it to another controller (where technically feasible).</li>
              <li><strong>Right to object</strong> — the right to object to processing based on legitimate interests or for direct marketing purposes.</li>
              <li><strong>Right to withdraw consent</strong> — where processing is based on consent, the right to withdraw that consent at any time without affecting the lawfulness of prior processing.</li>
              <li><strong>Right to lodge a complaint</strong> — the right to lodge a complaint with your local data protection authority if you believe we have processed your data unlawfully.</li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, contact us at{" "}
              <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                2BitEngineering@gmail.com
              </a>
              . We will respond to all verified requests within 30 calendar days. We may ask you to verify
              your identity before processing the request.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">12. Cookies and Tracking Technologies</h2>
            <p>We use a minimal cookie policy:</p>
            <ul className="mt-3 flex flex-col gap-2 list-disc list-inside">
              <li>
                <strong>Strictly necessary cookies</strong> — a single session cookie used to maintain
                your authenticated session when logged into your account. This cookie is required for
                the platform to function and cannot be disabled without losing access to your account.
                It is deleted automatically when you log out or when it expires (30 days of
                inactivity).
              </li>
            </ul>
            <p className="mt-3">
              We do not use analytics cookies, advertising cookies, tracking pixels, or any third-party
              cookies. We do not use fingerprinting or similar tracking technologies.
            </p>
            <p className="mt-3">
              If we introduce additional cookies in the future, we will update this Policy and, where
              required by law, obtain your consent before setting them.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">13. Third-Party Links</h2>
            <p>
              Our website may contain links to third-party websites, social media platforms, or services
              (such as LinkedIn or Instagram). These third parties have their own privacy policies, and
              we have no control over and accept no responsibility for their content or practices. We
              encourage you to review the privacy policy of any third-party site you visit.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">14. Children&apos;s Privacy</h2>
            <p>
              Our services are not directed to individuals under the age of 18. We do not knowingly
              collect personal data from children. If you believe we have inadvertently collected data
              from a child, please contact us immediately at{" "}
              <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                2BitEngineering@gmail.com
              </a>{" "}
              and we will delete the data without delay.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">15. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time to reflect changes in our practices,
              technology, legal requirements, or for other operational reasons. We will revise the
              &ldquo;Last updated&rdquo; date at the top of this page whenever changes are made.
            </p>
            <p className="mt-3">
              If changes are material — such as a new use of your data, a new third-party sharing
              arrangement, or a change in our legal basis for processing — we will notify you by email
              (if we hold your email address) or by posting a prominent notice on our website at least
              14 days before the changes take effect.
            </p>
            <p className="mt-3">
              Your continued use of our website or services after the effective date of any updated
              Policy constitutes your acceptance of the changes.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">16. Contact Us</h2>
            <p>
              If you have any questions, concerns, or requests relating to this Privacy Policy or our
              data practices, please contact our data privacy point of contact:
            </p>
            <ul className="mt-3 flex flex-col gap-1 text-on-secondary/85">
              <li><strong>2-Bit Engineering</strong></li>
              <li>Beirut, Lebanon</li>
              <li>
                Email:{" "}
                <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                  2BitEngineering@gmail.com
                </a>
              </li>
              <li>Phone: +961 70 633 184</li>
            </ul>
            <p className="mt-3">
              We aim to respond to all privacy-related enquiries within 5 business days.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
