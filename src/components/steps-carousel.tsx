"use client";

import { useRef, useState } from "react";
import { GiftIcon, QrIcon, ShuffleIcon, UsersIcon } from "./graphics";

const STEPS = [
  {
    num: "01",
    title: "Share a link",
    body: "Send the invite link, QR code, or short room code straight to your group chat.",
    icon: QrIcon,
  },
  {
    num: "02",
    title: "Add wishlists",
    body: "Everyone drops snacks, sizes, allergies, and links only their Santa can see.",
    icon: UsersIcon,
  },
  {
    num: "03",
    title: "Secret draw",
    body: "Names pair privately with exclusions respected. Even the host stays surprised.",
    icon: ShuffleIcon,
  },
  {
    num: "04",
    title: "Reveal night",
    body: "Drop gifts, guess who got you, and unmask every pairing together.",
    icon: GiftIcon,
  },
];

/**
 * Horizontal swipe snap-carousel with indicator dots on mobile,
 * automatically expanding into a clean 4-column grid on desktop.
 */
export function StepsCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.getBoundingClientRect().width ?? 1;
    const next = Math.round(el.scrollLeft / (cardWidth + 12));
    setActive(Math.min(STEPS.length - 1, Math.max(0, next)));
  };

  return (
    <div>
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4"
      >
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="glass flex w-[78vw] max-w-[290px] shrink-0 snap-center flex-col justify-between gap-6 rounded-3xl p-5 transition-transform duration-200 active:scale-[0.98] sm:w-auto sm:max-w-none"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.07] text-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs text-subtle">{step.num}</span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[17px] font-semibold tracking-tight text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile swipe indicator dots */}
      <div aria-hidden className="mt-4 flex items-center justify-center gap-1.5 sm:hidden">
        {STEPS.map((s, i) => (
          <span
            key={s.num}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === active ? "w-5 bg-crimson" : "w-1.5 bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
