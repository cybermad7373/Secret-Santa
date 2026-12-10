"use client";

import { useEffect } from "react";

/**
 * Fades and lifts every `.reveal` element in as it scrolls into view, site-wide,
 * including elements added later by client navigation.
 *
 * Elements already on screen when this mounts are shown at once, so server-rendered
 * content never flashes out and back in. Hiding is gated on `html.fx-reveal`, which
 * is only set here: without JavaScript or with reduced motion, everything stays visible.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    const seen = new WeakSet<Element>();
    const track = (el: Element, initial: boolean) => {
      if (seen.has(el) || el.classList.contains("is-in")) return;
      seen.add(el);
      if (initial && el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add("is-in");
        return;
      }
      io.observe(el);
    };

    document.querySelectorAll(".reveal").forEach((el) => track(el, true));
    root.classList.add("fx-reveal");

    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.classList.contains("reveal")) track(n, false);
          n.querySelectorAll(".reveal").forEach((el) => track(el, false));
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      root.classList.remove("fx-reveal");
    };
  }, []);

  return null;
}
