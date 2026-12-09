import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon, LogoMark } from "./graphics";

const pillBase =
  "group relative inline-flex h-14 w-full items-center justify-between gap-4 rounded-full pl-7 pr-2 text-[15px] font-medium tracking-tight transition-[transform,background-color,box-shadow] duration-500 ease-spring active:scale-[0.97] sm:w-auto";

export const pillPrimary = `${pillBase} bg-gradient-to-b from-[#ff4d6a] to-[#c8102e] text-white shadow-[0_10px_40px_-10px_rgba(255,59,92,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_18px_60px_-12px_rgba(255,59,92,1),inset_0_1px_0_rgba(255,255,255,0.35)]`;

export const pillGhost = `${pillBase} bg-white/6 text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] hover:bg-white/10`;

/** The trailing "button-in-button" icon well. */
export function IconWell({ children, tone = "light" }: { children?: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105 ${
        tone === "light" ? "bg-white/20" : "bg-white/10"
      }`}
    >
      {children ?? <ArrowIcon />}
    </span>
  );
}

export function PillLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
}) {
  return (
    <Link href={href} className={variant === "primary" ? pillPrimary : pillGhost}>
      <span>{children}</span>
      <IconWell tone={variant === "primary" ? "light" : "dark"} />
    </Link>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pine opacity-70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-pine" />
      </span>
      {children}
    </span>
  );
}

/** Glass double-bezel card. */
export function Bezel({
  children,
  className = "",
  coreClassName = "",
}: {
  children: ReactNode;
  className?: string;
  coreClassName?: string;
}) {
  return (
    <div className={`bezel spotlight ${className}`}>
      <div className={`bezel-core relative h-full ${coreClassName}`}>{children}</div>
    </div>
  );
}

/** Floating glass "island" nav. */
export function IslandNav({ children }: { children?: ReactNode }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-4 pt-4 sm:pt-6">
      <nav className="rise pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-6 rounded-full bg-[#0c0d14]/60 py-2 pl-4 pr-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
        <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          <LogoMark className="h-6 w-6" />
          <span>
            Secret <span className="font-display text-[19px] font-normal italic">Santa</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">{children}</div>
      </nav>
    </div>
  );
}

export function Backdrop() {
  return (
    <>
      <div className="aurora" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className="vignette" aria-hidden />
      <div className="grain" aria-hidden />
    </>
  );
}
