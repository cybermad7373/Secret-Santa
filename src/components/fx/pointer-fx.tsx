"use client";

import { useEffect, useRef } from "react";

/**
 * Feeds pointer coordinates (--mx / --my) to hovered `.spotlight` surfaces so
 * glass hairlines catch light naturally, and drives a subtle ambient glow behind
 * the pointer on fine-pointer desktop devices. Keeps the native cursor clean.
 */
export function PointerFx() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let tx = -400;
    let ty = -400;
    let gx = tx;
    let gy = ty;
    let raf = 0;
    let visible = false;

    const setVisible = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      if (glow.current) glow.current.style.opacity = v ? "1" : "0";
    };

    const loop = () => {
      gx += (tx - gx) * 0.08;
      gy += (ty - gy) * 0.08;
      if (glow.current) glow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);

      const target = e.target instanceof Element ? e.target : null;
      const surface = target?.closest<HTMLElement>(".spotlight");
      if (surface) {
        const r = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${e.clientX - r.left}px`);
        surface.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };

    const onLeave = () => setVisible(false);

    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden>
      <div ref={glow} className="cursor-glow opacity-0 transition-opacity duration-700" />
    </div>
  );
}
