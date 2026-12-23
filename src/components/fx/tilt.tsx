"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Subtle, weighted 3D glass tilt toward the pointer on desktop.
 * Settles smoothly back to rest with an editorial spring curve.
 */
export function Tilt({
  children,
  max = 6,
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
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const apply = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transition = "transform 0.2s cubic-bezier(0.22,1,0.36,1)";
      card.style.transform = `rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
    };
    const reset = () => {
      card.style.transition = "transform 0.9s cubic-bezier(0.16,1,0.3,1)";
      card.style.transform = "rotateX(0deg) rotateY(0deg)";
    };

    host.addEventListener("pointermove", apply);
    host.addEventListener("pointerleave", reset);
    host.addEventListener("pointercancel", reset);
    return () => {
      host.removeEventListener("pointermove", apply);
      host.removeEventListener("pointerleave", reset);
      host.removeEventListener("pointercancel", reset);
    };
  }, [max]);

  return (
    <div ref={outer} className={`[perspective:1400px] ${className}`}>
      <div ref={inner} className="relative [transform-style:preserve-3d] will-change-transform">
        {children}
      </div>
    </div>
  );
}
