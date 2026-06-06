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
          <li key={item.q} className={`glass-card overflow-hidden rounded-2xl border-l-2 transition-colors duration-300 ${isOpen ? "border-l-primary" : "border-l-transparent"}`}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-base font-semibold text-on-secondary md:text-lg">
                {item.q}
              </span>
              <span
                aria-hidden
                className={`flex size-7 flex-none items-center justify-center rounded-full border border-[var(--glass-border)] text-primary transition-transform duration-200 ${
                  isOpen ? "rotate-45" : ""
                }`}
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
                <p className="px-5 pb-5 text-on-secondary/85">{item.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
