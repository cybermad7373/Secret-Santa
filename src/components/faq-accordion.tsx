"use client";

import { useState } from "react";
import { ChevronDownIcon } from "./graphics";

export type FaqItem = { q: string; a: string };

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            data-open={isOpen}
            className="accordion-item glass overflow-hidden rounded-2xl transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-foreground active:bg-white/[0.03]"
            >
              <span>{item.q}</span>
              <ChevronDownIcon className="accordion-chevron h-4 w-4 shrink-0 text-muted transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" />
            </button>
            <div className="accordion-body">
              <div className="accordion-inner">
                <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
