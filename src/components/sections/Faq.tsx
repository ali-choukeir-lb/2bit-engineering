"use client";

import { useState } from "react";

type Item = { q: string; a: string };

export default function Faq({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li
            key={item.q}
            className={`card-trace glass-card rounded-2xl transition-all duration-300 ${isOpen ? "card-trace--active" : ""}`}
            style={{
              borderColor: isOpen ? "rgba(0,90,220,0.65)" : undefined,
              boxShadow: isOpen
                ? "0 0 0 1px rgba(0,90,220,0.18) inset, 0 0 28px rgba(0,90,220,0.20), 0 8px 24px rgba(0,0,0,0.40)"
                : undefined,
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span
                className="text-base font-semibold transition-colors duration-300 md:text-lg"
                style={{ color: isOpen ? "#b0ccff" : "var(--on-secondary)" }}
              >
                {item.q}
              </span>
              <span
                aria-hidden
                className={`flex size-7 flex-none items-center justify-center rounded-full transition-all duration-300 ${
                  isOpen ? "rotate-45" : ""
                }`}
                style={{
                  background: isOpen ? "rgba(0,90,220,0.18)" : "transparent",
                  border: `1px solid ${isOpen ? "rgba(0,90,220,0.60)" : "var(--glass-border)"}`,
                  color: isOpen ? "#b0ccff" : "var(--primary-color)",
                  boxShadow: isOpen ? "0 0 8px rgba(0,90,220,0.45)" : "none",
                }}
              >
                +
              </span>
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 leading-relaxed text-on-secondary/85">
                  {item.a}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
