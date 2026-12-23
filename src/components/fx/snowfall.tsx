"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  phase: number;
  depth: number;
  tint: "white" | "gold";
};

/**
 * Whisper-quiet depth-layered snowfall canvas that drifts softly behind the UI
 * and gently parts near the cursor on desktop. Pauses automatically when hidden.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let running = true;

    const makeFlake = (initial: boolean): Flake => {
      const depth = Math.random();
      const isGold = depth > 0.86;
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : -12,
        r: 0.45 + depth * 1.45,
        vx: (Math.random() - 0.5) * (0.12 + depth * 0.14),
        vy: 0.16 + depth * 0.36,
        a: isGold ? 0.14 + depth * 0.18 : 0.08 + depth * 0.24,
        phase: Math.random() * Math.PI * 2,
        depth,
        tint: isGold ? "gold" : "white",
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = Math.round(Math.min(90, (w * h) / 16000));
      const count = Math.max(18, Math.round(base * (reduced ? 0.25 : 1)));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    let t = 0;
    const tick = () => {
      if (!running) return;
      t += 0.006;
      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        f.phase += 0.006;
        f.x += f.vx + Math.sin(f.phase + t) * (0.12 + f.depth * 0.16);
        f.y += f.vy;

        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          const radius = 120;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1;
            const force = (1 - d / radius) * 0.9 * (0.4 + f.depth);
            f.x += (dx / d) * force;
            f.y += (dy / d) * force;
          }
        }

        if (f.y > h + 14 || f.x < -20 || f.x > w + 20) Object.assign(f, makeFlake(false));
        ctx.fillStyle = f.tint === "gold" ? `rgba(246,223,167,${f.a})` : `rgba(255,255,255,${f.a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => {
      running = document.visibilityState === "visible";
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[2]" />;
}
