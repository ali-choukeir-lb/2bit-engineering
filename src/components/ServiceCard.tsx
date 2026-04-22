import type { Service } from "@prisma/client";

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="glass-surface flex h-full flex-col gap-4 rounded-xl p-6">
      <header>
        <h3 className="text-xl font-bold text-on-secondary">{service.title}</h3>
        {service.priceTier && (
          <p className="mt-1 text-sm uppercase tracking-wide text-on-secondary/70">
            {service.priceTier}
          </p>
        )}
      </header>

      <p className="text-on-secondary/85">{service.description}</p>

      {service.features.length > 0 && (
        <ul className="mt-auto flex flex-col gap-1.5 text-sm text-on-secondary/90">
          {service.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span aria-hidden className="mt-1 inline-block size-1.5 rounded-full bg-[var(--glow-blue)]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
