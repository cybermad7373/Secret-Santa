"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, input, select, textarea, label, [data-magnetic], [role='button']";

/**
 * Desktop: soft glow + trailing ring cursor that swells over interactive elements,
 * and feeds --mx/--my to any `.spotlight` surface under the pointer.
 * Touch: ripple rings at each tap and a light haptic tick where supported.
 * The native cursor stays visible so nothing about input changes for the user.
 */
export function PointerFx() {
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ripples = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tx = -200;
    let ty = -200;
    let rx = tx;
    let ry = ty;
    let gx = tx;
    let gy = ty;
    let raf = 0;
    let visible = false;

    const setVisible = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      for (const el of [glow.current, ring.current, dot.current]) if (el) el.style.opacity = v ? "1" : "0";
    };

    const loop = () => {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      gx += (tx - gx) * 0.06;
      gy += (ty - gy) * 0.06;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (glow.current) glow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);

      const target = e.target instanceof Element ? e.target : null;
      if (ring.current) ring.current.dataset.hover = String(Boolean(target?.closest(INTERACTIVE)));

      const surface = target?.closest<HTMLElement>(".spotlight");
      if (surface) {
        const r = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${e.clientX - r.left}px`);
        surface.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        if (ring.current) ring.current.dataset.down = "true";
        return;
      }
      if (reduced || !ripples.current) return;
      const el = document.createElement("span");
      el.className = "tap-ripple";
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      ripples.current.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
      if ("vibrate" in navigator) navigator.vibrate?.(6);
    };
    const onUp = () => {
      if (ring.current) ring.current.dataset.down = "false";
    };
    const onLeave = () => setVisible(false);

    if (fine && !reduced) raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden>
      <div ref={glow} className="cursor-glow opacity-0 transition-opacity duration-700" />
      <div ref={ring} className="cursor-ring opacity-0" />
      <div ref={dot} className="cursor-dot opacity-0" />
      <div ref={ripples} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" />
    </div>
  );
}
