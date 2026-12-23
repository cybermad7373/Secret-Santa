import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon, LogoMark } from "./graphics";

const pillBase =
  "group relative inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full px-6 text-[14px] font-medium tracking-[-0.01em] transition-[transform,background-color,box-shadow,color] duration-300 ease-spring active:scale-[0.98] sm:w-auto";

export const pillPrimary = `${pillBase} seal-sheen bg-gradient-to-b from-[#f75c74] via-[#d62848] to-[#a61533] text-white shadow-[0_12px_32px_-10px_rgba(214,40,72,0.75),inset_0_1px_0_rgba(255,255,255,0.34)] hover:shadow-[0_16px_42px_-10px_rgba(244,63,94,0.88),inset_0_1px_0_rgba(255,255,255,0.42)] hover:-translate-y-px`;

export const pillLight = `${pillBase} bg-[#f8f2e7] text-[#140e0b] shadow-[0_10px_28px_-12px_rgba(255,240,210,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white hover:-translate-y-px`;

export const pillGhost = `${pillBase} bg-[#fff5e6]/[0.05] text-foreground shadow-[inset_0_0_0_1px_rgba(255,240,220,0.14)] backdrop-blur-md hover:bg-[#fff5e6]/[0.09] hover:shadow-[inset_0_0_0_1px_rgba(255,240,220,0.22)]`;

export function IconWell({ children, tone = "light" }: { children?: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-spring group-hover:translate-x-0.5 ${
        tone === "light" ? "text-white/90" : "text-muted group-hover:text-foreground"
      }`}
    >
      {children ?? <ArrowIcon className="h-4 w-4" />}
    </span>
  );
}

export function PillLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "light" | "ghost";
  className?: string;
}) {
  const styles = variant === "primary" ? pillPrimary : variant === "light" ? pillLight : pillGhost;
  return (
    <Link href={href} className={`${styles} ${className}`}>
      <span>{children}</span>
      {variant !== "ghost" && (
        <ArrowIcon className="h-4 w-4 transition-transform duration-300 ease-spring group-hover:translate-x-0.5" />
      )}
    </Link>
  );
}

export function Eyebrow({
  children,
  tone = "gold",
}: {
  children: ReactNode;
  tone?: "pine" | "gold" | "crimson";
}) {
  const dot = tone === "gold" ? "bg-gold" : tone === "crimson" ? "bg-crimson" : "bg-pine";
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#fff5e6]/[0.045] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.17em] text-muted shadow-[inset_0_0_0_1px_rgba(250,224,168,0.16)] backdrop-blur-md">
      <span className="relative flex h-1.5 w-1.5">
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${dot} opacity-55`} />
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${dot}`} />
      </span>
      {children}
    </span>
  );
}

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
      <div className={`bezel-core relative z-[1] h-full ${coreClassName}`}>{children}</div>
    </div>
  );
}

export function IslandNav({
  children,
  links,
}: {
  children?: ReactNode;
  links?: { href: string; label: string }[];
}) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-4 pt-4 sm:pt-5">
      <nav
        aria-label="Primary"
        className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-4 rounded-full bg-[#140f0c]/75 py-2 pl-4 pr-2 shadow-[inset_0_1px_0_rgba(255,244,224,0.14),inset_0_0_0_1px_rgba(255,240,220,0.08),0_20px_48px_-24px_rgba(0,0,0,0.92)] backdrop-blur-2xl"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-foreground transition-opacity hover:opacity-90"
        >
          <LogoMark className="h-6 w-6" />
          <span>
            Secret <span className="font-display text-[19px] font-normal italic text-champagne">Santa</span>
          </span>
        </Link>

        {links && links.length > 0 && (
          <div className="hidden items-center gap-1 md:flex">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition-colors duration-200 hover:bg-[#fff5e6]/[0.06] hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">{children}</div>
      </nav>
    </header>
  );
}

/**
 * Perfectly aligned warm fairy lights across the top edge.
 * Each bulb renders inside a gentle repeating flex arch so sockets always stay exact
 * on mobile, laptop, and ultrawide monitors.
 */
function FairyLights() {
  const bulbs = [
    { c: "#fae0a8", drop: 6, d: "0ms" },
    { c: "#f43f5e", drop: 14, d: "500ms" },
    { c: "#fae0a8", drop: 18, d: "1100ms" },
    { c: "#34d399", drop: 14, d: "1600ms" },
    { c: "#f0c472", drop: 6, d: "800ms" },
    { c: "#f43f5e", drop: 12, d: "1400ms" },
    { c: "#fae0a8", drop: 18, d: "300ms" },
    { c: "#34d399", drop: 13, d: "1900ms" },
    { c: "#f0c472", drop: 6, d: "2400ms" },
    { c: "#f43f5e", drop: 14, d: "650ms" },
    { c: "#fae0a8", drop: 18, d: "1250ms" },
    { c: "#34d399", drop: 12, d: "2100ms" },
  ];

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[3] flex justify-around px-2 opacity-75"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#fff0dc]/15 to-transparent" />
      {bulbs.map((b, i) => (
        <div
          key={i}
          className={`flex flex-col items-center ${i >= 6 && i % 2 === 1 ? "hidden sm:flex" : ""}`}
        >
          <span className="w-px bg-[#fff0dc]/16" style={{ height: `${b.drop}px` }} />
          <span className="h-1 w-1.5 rounded-t-[2px] bg-[#2a201b]" />
          <span
            className="fairy-bulb h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: b.c,
              boxShadow: `0 0 10px 2px ${b.c}`,
              ["--d" as string]: b.d,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export function Backdrop() {
  return (
    <>
      <div className="stage-glow" aria-hidden>
        <span className="stage-orb stage-orb-a" />
        <span className="stage-orb stage-orb-b" />
        <span className="stage-orb stage-orb-c" />
      </div>
      <div className="stage-grid" aria-hidden />
      <FairyLights />
      <div className="grain" aria-hidden />
    </>
  );
}
