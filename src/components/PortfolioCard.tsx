import Link from "next/link";
import type { Portfolio } from "@prisma/client";

export default function PortfolioCard({ item }: { item: Portfolio }) {
  return (
    <Link
      href={`/portfolio/${item.slug}`}
      className="group glass-card flex h-full flex-col overflow-hidden rounded-2xl"
    >
      <div className="aspect-[16/10] w-full bg-[color:var(--secondary-color)]">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-on-secondary/50">
            No image
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-bold text-on-secondary group-hover:text-[#bfefff]">
          {item.title}
        </h3>
        <p className="text-sm text-on-secondary/85">{item.summary}</p>

        {item.tech.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5">
            {item.tech.slice(0, 4).map((t) => (
              <li
                key={t}
                className="rounded-full border border-[var(--glass-border)] px-2 py-0.5 text-xs text-on-secondary/85"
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
