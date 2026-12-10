"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, input, select, textarea, label, summary, [role='button']";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};

const SPARK_COLORS = ["238,90,114", "243,212,142", "92,201,149", "255,255,255"];

/**
 * Site-wide pointer effects, all decorative (aria-hidden, pointer-events none):
 * - every click or tap throws a small burst of festive sparks;
 * - desktop: soft glow and a trailing ring cursor that swells over anything
 *   clickable and squeezes on press; `.magnetic` elements lean toward the
 *   pointer; `.spotlight` surfaces get a lit edge under the pointer;
 * - touch: a ripple ring at each tap.
 * The native cursor stays, and everything is skipped for reduced motion.
 */
export function PointerFx() {
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ripples = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sparks: Spark[] = [];
    let sparkRaf = 0;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStar = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 2);
      ctx.quadraticCurveTo(x, y, x + s * 2, y);
      ctx.quadraticCurveTo(x, y, x, y + s * 2);
      ctx.quadraticCurveTo(x, y, x - s * 2, y);
      ctx.quadraticCurveTo(x, y, x, y - s * 2);
      ctx.fill();
    };

    // The spark loop only runs while sparks are alive.
    const sparkTick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.95;
        s.vy = s.vy * 0.95 + 0.07;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 1;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const k = s.life / s.max;
        ctx.fillStyle = `rgba(${s.color},${k.toFixed(3)})`;
        drawStar(s.x, s.y, s.size * (0.35 + k));
      }
      sparkRaf = sparks.length ? requestAnimationFrame(sparkTick) : 0;
    };

    const burst = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = Math.random() * 3 + 1.4;
        const max = 42 + Math.random() * 26;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          life: max,
          max,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
          size: Math.random() * 1.8 + 1,
        });
      }
      if (!sparkRaf) sparkRaf = requestAnimationFrame(sparkTick);
    };

    /* ----- cursor follow (desktop) ----- */
    let tx = -200;
    let ty = -200;
    let rx = tx;
    let ry = ty;
    let gx = tx;
    let gy = ty;
    let cursorRaf = 0;
    let visible = false;
    let magnet: HTMLElement | null = null;

    const setVisible = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      for (const el of [glow.current, ring.current, dot.current]) if (el) el.style.opacity = v ? "1" : "0";
    };

    const cursorLoop = () => {
      rx += (tx - rx) * 0.2;
      ry += (ty - ry) * 0.2;
      gx += (tx - gx) * 0.07;
      gy += (ty - gy) * 0.07;
      if (dot.current) dot.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (glow.current) glow.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      cursorRaf = requestAnimationFrame(cursorLoop);
    };

    const releaseMagnet = () => {
      if (!magnet) return;
      magnet.style.transition = "translate 0.8s cubic-bezier(0.16,1,0.3,1)";
      magnet.style.translate = "0 0";
      magnet = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);

      const target = e.target instanceof Element ? e.target : null;
      if (ring.current) ring.current.dataset.hover = String(Boolean(target?.closest(INTERACTIVE)));

      // Magnetic buttons: translate (not transform) so active:scale still works.
      const m = target?.closest<HTMLElement>(".magnetic") ?? null;
      if (m !== magnet) releaseMagnet();
      if (m && !(m as HTMLButtonElement).disabled) {
        magnet = m;
        const r = m.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        m.style.transition = "translate 0.2s cubic-bezier(0.32,0.72,0,1)";
        m.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }

      const surface = target?.closest<HTMLElement>(".spotlight");
      if (surface) {
        const r = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${e.clientX - r.left}px`);
        surface.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };

    const onDown = (e: PointerEvent) => {
      burst(e.clientX, e.clientY, e.pointerType === "mouse" ? 12 : 16);
      if (e.pointerType === "mouse") {
        if (ring.current) ring.current.dataset.down = "true";
        return;
      }
      if (!ripples.current) return;
      const el = document.createElement("span");
      el.className = "tap-ripple";
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      ripples.current.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
    };
    const onUp = () => {
      if (ring.current) ring.current.dataset.down = "false";
    };
    const onLeave = () => {
      setVisible(false);
      releaseMagnet();
    };

    resize();
    if (fine) cursorRaf = requestAnimationFrame(cursorLoop);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(cursorRaf);
      cancelAnimationFrame(sparkRaf);
      releaseMagnet();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="no-print">
      <div ref={glow} className="cursor-glow opacity-0 transition-opacity duration-700" />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[59]" />
      <div ref={ripples} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" />
      <div ref={ring} className="cursor-ring opacity-0" />
      <div ref={dot} className="cursor-dot opacity-0" />
    </div>
  );
}
