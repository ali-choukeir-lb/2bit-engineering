import Link from "next/link";
import type { Portfolio } from "@prisma/client";

function MobileCard({ item }: { item: Portfolio }) {
  return (
    <Link
      href={`/portfolio/${item.slug}`}
      className="card-trace glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300"
    >
      <div className="h-52 w-full flex-shrink-0 overflow-hidden bg-[color:var(--secondary-color)]">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-on-secondary/30">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="font-bold text-on-secondary transition-colors group-hover:text-[#b0ccff]">
          {item.title}
        </h3>
        <p className="text-sm text-on-secondary/70">{item.summary}</p>
        {item.tech.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1 pt-2">
            {item.tech.slice(0, 3).map((t) => (
              <li
                key={t}
                className="rounded-full border border-[var(--glass-border)] px-2 py-0.5 text-xs text-on-secondary/70"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}

function Cell({ item, bright }: { item: Portfolio | null; bright: boolean }) {
  const border = bright
    ? "border-blue-400/45 bg-blue-500/[0.06]"
    : "border-blue-500/15 bg-white/[0.01]";

  if (!item) {
    return (
      <div className={`flex h-full items-center justify-center rounded-xl border text-sm text-on-secondary/20 ${border}`}>
        —
      </div>
    );
  }

  return (
    <Link
      href={`/portfolio/${item.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-xl border transition-all duration-300 hover:border-blue-400/60 hover:shadow-[0_0_24px_rgba(59,130,246,0.18)] ${border}`}
    >
      <div className="h-44 w-full flex-shrink-0 overflow-hidden bg-[color:var(--secondary-color)]">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-on-secondary/30">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className={`font-bold transition-colors group-hover:text-[#b0ccff] ${bright ? "text-on-secondary" : "text-on-secondary/80"}`}>
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm text-on-secondary/70">{item.summary}</p>
        {item.tech.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1">
            {item.tech.slice(0, 3).map((t) => (
              <li key={t} className="rounded-full border border-[var(--glass-border)] px-2 py-0.5 text-xs text-on-secondary/70">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}

export default function PortfolioLogoGrid({ items }: { items: Portfolio[] }) {
  const cells: (Portfolio | null)[] = items.slice(0, 4) as (Portfolio | null)[];
  while (cells.length < 4) cells.push(null);
  const [c0, c1, c2, c3] = cells;

  return (
    <>
      {/* Mobile: stacked full-width cards */}
      <div className="flex flex-col gap-4 md:hidden">
        {items.slice(0, 4).map((item) => (
          <MobileCard key={item.id} item={item} />
        ))}
      </div>

      {/* Desktop: 2×2 crosshair grid */}
      <div className="hidden md:block group/grid relative rounded-2xl border border-blue-500/30 bg-white/[0.015] p-2 transition-all duration-500 hover:border-blue-400/55 hover:shadow-[0_0_40px_rgba(59,130,246,0.13)]">
        {/* Crosshair connector lines */}
        <div className="pointer-events-none absolute inset-2">
          <div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-blue-400/35 transition-colors duration-500 group-hover/grid:bg-blue-400/60" />
          <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-blue-400/35 transition-colors duration-500 group-hover/grid:bg-blue-400/60" />
          <div className="absolute left-1/2 top-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/65 transition-all duration-500 group-hover/grid:scale-125 group-hover/grid:bg-blue-300 group-hover/grid:shadow-[0_0_10px_rgba(59,130,246,0.9)]" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="aspect-[5/4]"><Cell item={c0} bright /></div>
          <div className="aspect-[5/4]"><Cell item={c1} bright={false} /></div>
          <div className="aspect-[5/4]"><Cell item={c2} bright={false} /></div>
          <div className="aspect-[5/4]"><Cell item={c3} bright /></div>
        </div>
      </div>
    </>
  );
}
