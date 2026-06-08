import type { Service } from "@prisma/client";
import {
  Globe, Palette, ShoppingBag, Server, Smartphone,
  TrendingUp, Wrench, Sparkles, ShieldCheck, LayoutDashboard,
  Database, Code2, CloudCog, Bot, type LucideIcon,
} from "lucide-react";

const ICON_MAP: [string, LucideIcon][] = [
  ["automation", Bot], ["robot", Bot], ["bot", Bot],
  ["cloud", CloudCog], ["infrastructure", CloudCog],
  ["web", Globe], ["website", Globe], ["site", Globe],
  ["design", Palette], ["ui", Palette], ["ux", Palette],
  ["ecommerce", ShoppingBag], ["shop", ShoppingBag], ["store", ShoppingBag],
  ["backend", Server], ["api", Server], ["server", Server],
  ["mobile", Smartphone], ["app", Smartphone],
  ["seo", TrendingUp], ["marketing", TrendingUp],
  ["maintenance", Wrench], ["support", Wrench],
  ["branding", Sparkles], ["brand", Sparkles],
  ["auth", ShieldCheck], ["security", ShieldCheck],
  ["dashboard", LayoutDashboard], ["admin", LayoutDashboard],
  ["database", Database], ["data", Database],
];

function pickIcon(slug: string): LucideIcon {
  const lower = slug.toLowerCase();
  for (const [key, icon] of ICON_MAP) {
    if (lower.includes(key)) return icon;
  }
  return Code2;
}

export default function ServiceCard({ service }: { service: Service }) {
  const Icon = pickIcon(service.slug);

  return (
    <article className="card-trace glass-card group flex h-full flex-col gap-5 rounded-2xl p-6 transition-all duration-300 hover:border-[rgba(0,90,220,0.65)] hover:shadow-[0_0_32px_rgba(0,90,220,0.18),0_8px_28px_rgba(0,0,0,0.45)]">
      <div
        className="flex size-14 items-center justify-center rounded-2xl transition-all duration-300 group-hover:shadow-[0_0_22px_rgba(0,90,220,0.65),0_0_44px_rgba(0,90,220,0.25)]"
        style={{
          background: "rgba(0,90,220,0.10)",
          border: "1px solid rgba(0,90,220,0.28)",
        }}
      >
        <Icon
          size={26}
          style={{ color: "var(--primary-color)" }}
          className="transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(0,90,220,0.95)] group-hover:scale-110"
        />
      </div>

      <h3 className="text-xl font-bold text-on-secondary transition-colors duration-300 group-hover:text-[#b0ccff]">
        {service.title}
      </h3>

      <p className="leading-relaxed text-on-secondary/85">{service.description}</p>

      {service.features.length > 0 && (
        <ul className="mt-auto flex flex-col gap-1.5 text-sm text-on-secondary/90">
          {service.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span
                aria-hidden
                className="mt-1 inline-block size-1.5 shrink-0 rounded-full bg-[var(--glow-blue)]"
              />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
