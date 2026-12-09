"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * 3D tilt toward the pointer on desktop. On phones, gently follows a finger
 * dragging across it, then settles back with a spring.
 */
export function Tilt({
  children,
  max = 14,
  className = "",
}: {
  children: ReactNode;
  max?: number;
  className?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = outer.current;
    const card = inner.current;
    if (!host || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const apply = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "transform 0.25s cubic-bezier(0.32,0.72,0,1)";
      card.style.transform = `rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) scale3d(1.03,1.03,1)`;
      card.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
      card.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
    };
    const reset = () => {
      card.style.transition = "transform 1.2s cubic-bezier(0.16,1,0.3,1)";
      card.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
    };

    host.addEventListener("pointermove", apply);
    host.addEventListener("pointerleave", reset);
    host.addEventListener("pointerup", reset);
    host.addEventListener("pointercancel", reset);
    return () => {
      host.removeEventListener("pointermove", apply);
      host.removeEventListener("pointerleave", reset);
      host.removeEventListener("pointerup", reset);
      host.removeEventListener("pointercancel", reset);
    };
  }, [max]);

  return (
    <div ref={outer} className={`[perspective:1200px] ${className}`}>
      <div ref={inner} className="relative [transform-style:preserve-3d] will-change-transform">
        {children}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
          style={{
            background:
              "radial-gradient(circle at var(--gx,50%) var(--gy,30%), rgba(255,255,255,0.35), transparent 55%)",
            borderRadius: "2rem",
          }}
        />
      </div>
    </div>
  );
}
