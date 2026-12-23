import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon, LogoMark } from "./graphics";
import { ScrollProgress } from "./scroll-progress";

const buttonBase =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium tracking-[-0.01em] transition-[transform,background-color,box-shadow,color] duration-200 active:scale-[0.96] sm:w-auto";

export const pillPrimary = `${buttonBase} btn-sheen bg-gradient-to-b from-[#fb7185] via-[#e11d48] to-[#be123c] text-white shadow-[0_12px_32px_-10px_rgba(225,29,72,0.72),inset_0_1px_0_rgba(255,255,255,0.3)] hover:shadow-[0_16px_38px_-10px_rgba(244,63,94,0.85)]`;

export const pillLight = `${buttonBase} bg-[#f8f6f2] text-[#09090b] shadow-[0_10px_28px_-12px_rgba(255,255,255,0.3)] hover:bg-white`;

export const pillGhost = `${buttonBase} glass text-foreground hover:bg-white/[0.08]`;

export function IconWell({ children, tone = "light" }: { children?: ReactNode; tone?: "light" | "dark" }) {
  return (
    <span
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center ${
        tone === "light" ? "text-white/90" : "text-muted"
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
      {variant === "primary" && <ArrowIcon className="h-4 w-4" />}
    </Link>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-crimson shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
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
  return <div className={`glass-strong rounded-3xl ${className} ${coreClassName}`}>{children}</div>;
}

export function IslandNav({
  children,
  links,
}: {
  children?: ReactNode;
  links?: { href: string; label: string }[];
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-background/70 backdrop-blur-xl">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground transition-opacity active:opacity-75"
        >
          <LogoMark className="h-5 w-5" />
          <span>Secret Santa</span>
        </Link>

        {links && links.length > 0 && (
          <div className="hidden items-center gap-6 sm:flex">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-muted transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">{children}</div>
      </nav>
      <ScrollProgress />
    </header>
  );
}

export function Backdrop() {
  return (
    <div className="ambient-bg" aria-hidden>
      <span className="ambient-orb ambient-orb-1" />
      <span className="ambient-orb ambient-orb-2" />
      <span className="ambient-orb ambient-orb-3" />
    </div>
  );
}
