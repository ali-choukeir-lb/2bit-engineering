import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms governing projects and services delivered by 2-Bit Engineering.",
};

export default function TermsPage() {
  return (
    <section className="relative px-5 py-24 md:py-32">
      <div className="mx-auto max-w-3xl">
        <span className="eyebrow">Legal</span>
        <h1 className="h-display mt-2 text-4xl font-bold md:text-5xl">Terms of Service</h1>
        <p className="mt-4 text-sm text-on-secondary/60">Last updated: June 2026</p>

        <div className="mt-12 flex flex-col gap-10 text-on-secondary/85 leading-relaxed">
          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Overview</h2>
            <p>
              These terms apply to all projects and services delivered by 2-Bit Engineering
              (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a web development studio based in Beirut,
              Lebanon. By engaging us for a project you agree to these terms. Each project is
              governed by a separate scope agreement; in the event of a conflict, the scope
              agreement takes precedence.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Services</h2>
            <p>
              We build custom web solutions — marketing sites, admin dashboards, APIs, and web
              applications. Every engagement is scoped individually; we do not sell off-the-shelf
              products or templates. Work begins only after a scope of work is agreed upon in
              writing and the deposit is received.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Payment &amp; Billing</h2>
            <ul className="flex flex-col gap-2 list-disc list-inside">
              <li>A deposit (typically 50% of the project total) is required before work begins.</li>
              <li>Remaining balance is due on delivery or as defined in the project milestone schedule.</li>
              <li>Invoices unpaid after 14 days may result in work being paused until payment is received.</li>
              <li>All prices are quoted in USD unless otherwise agreed.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Ownership</h2>
            <p>
              Upon receipt of full payment, you own the final deliverable outright — source code,
              designs, and all project assets. We retain no ongoing rights to your codebase.
            </p>
            <p className="mt-3">
              We reserve the right to display the completed project in our portfolio and reference
              it in case studies unless you request otherwise in writing before project kickoff.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Confidentiality</h2>
            <p>
              We treat all client information — business details, project specifications, and source
              code — as confidential. We will not share, sell, or disclose your information to third
              parties without your explicit consent, except where required by law.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Revisions &amp; Scope</h2>
            <p>
              Each project includes a defined number of revision rounds as agreed in the scope
              document. Requests that fall outside the agreed scope — additional features, design
              overhauls, or significant functional changes — will be quoted and billed separately.
              We will always notify you before proceeding with out-of-scope work.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Limitation of Liability</h2>
            <p>
              We deliver production-quality work and stand behind it. However, we are not liable
              for indirect, incidental, or consequential damages including lost revenue, data loss,
              or business interruption arising from the use of our deliverables. Our total liability
              for any claim is capped at the total fees paid for the project in question.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Termination</h2>
            <p>
              Either party may terminate a project engagement with written notice. Work completed
              up to the termination date will be invoiced and is payable within 14 days. Deposits
              are non-refundable once work has commenced. Upon full payment of outstanding amounts,
              all completed work will be handed over to you.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Governing Law</h2>
            <p>
              These terms are governed by the laws of Lebanon. Any disputes arising from a project
              engagement will be subject to the jurisdiction of the courts of Beirut, Lebanon.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-on-secondary mb-3">Contact</h2>
            <p>
              Questions about these terms? Reach us at{" "}
              <a href="mailto:2BitEngineering@gmail.com" className="text-primary underline">
                2BitEngineering@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
