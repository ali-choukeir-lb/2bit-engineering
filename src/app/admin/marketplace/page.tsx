import Link from "next/link";

export const metadata = { title: "Marketplace — Admin" };

const futureSections = [
  {
    title: "Listings",
    body: "Create, edit, and unpublish individual marketplace items. Mirrors the existing Service / Portfolio editors.",
  },
  {
    title: "Categories",
    body: "Group listings into browsable buckets and control their order on the public page.",
  },
  {
    title: "Featured items",
    body: "Pin a small set of listings to the top of the marketplace home — same pattern as the 'featured' tier flag in pricing.",
  },
  {
    title: "Settings",
    body: "Toggle the public marketplace between Coming-soon and Live, and edit the headline + highlight cards shown to visitors before launch.",
  },
];

export default function AdminMarketplacePage() {
  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-bold text-on-secondary">Marketplace</h1>
        <p className="mt-1 text-sm text-on-secondary/70">
          Future home of the marketplace editor.
        </p>
      </header>

      <article className="glass-surface rounded-xl p-5">
        <h2 className="text-base font-bold text-on-secondary">Status</h2>
        <p className="mt-2 text-sm text-on-secondary/85">
          No marketplace data model exists yet, so there&apos;s nothing to manage
          here today. The public{" "}
          <Link href="/marketplace" className="underline" target="_blank">
            /marketplace
          </Link>{" "}
          URL currently serves a Coming-soon page to signed-out visitors and
          regular users; admins are redirected here automatically.
        </p>
      </article>

      <article className="glass-surface rounded-xl p-5">
        <h2 className="text-base font-bold text-on-secondary">
          What will live here
        </h2>
        <p className="mt-2 text-sm text-on-secondary/75">
          Once the listings model lands, this page will host the same
          create-edit-delete shape used by Services / Pricing / Portfolio.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {futureSections.map((s) => (
            <li
              key={s.title}
              className="rounded-lg border border-[var(--glass-border)]/60 p-4"
            >
              <h3 className="text-sm font-bold text-on-secondary">{s.title}</h3>
              <p className="mt-1 text-sm text-on-secondary/75">{s.body}</p>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
