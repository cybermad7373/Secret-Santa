"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./graphics";

/**
 * Sleek mobile-only bottom CTA pill that slides up once the user scrolls past the hero
 * and hides gracefully when reaching the bottom CTA / footer.
 */
export function MobileCtaBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const remaining = document.documentElement.scrollHeight - window.innerHeight - y;
      setVisible(y > 460 && remaining > 260);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <Link
        href="/login"
        tabIndex={visible ? 0 : -1}
        className="btn-sheen inline-flex h-12 w-full max-w-[320px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#fb7185] via-[#e11d48] to-[#be123c] px-6 text-[15px] font-medium text-white shadow-[0_14px_36px_-8px_rgba(225,29,72,0.85),0_4px_14px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.32)] transition-transform active:scale-[0.96]"
      >
        Start a room
        <ArrowIcon className="h-4 w-4" />
      </Link>
    </div>
  );
}
