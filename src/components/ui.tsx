import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon, LogoMark } from "./graphics";

const buttonBase =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors duration-150 sm:w-auto";

export const pillPrimary = `${buttonBase} bg-crimson text-white hover:bg-[#e53555] active:bg-[#c81e3d]`;

export const pillLight = `${buttonBase} bg-foreground text-background hover:bg-white`;

export const pillGhost = `${buttonBase} border border-white/10 bg-white/[0.03] text-foreground hover:bg-white/[0.07]`;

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
    </Link>
  );
}

export function Eyebrow({ children }: { children: ReactNode; tone?: "pine" | "gold" | "crimson" }) {
  return (
    <span className="inline-flex items-center text-xs font-medium tracking-wide text-muted">{children}</span>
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
  return <div className={`card ${className} ${coreClassName}`}>{children}</div>;
}

export function IslandNav({
  children,
  links,
}: {
  children?: ReactNode;
  links?: { href: string; label: string }[];
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-background/85 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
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
    </header>
  );
}

export function Backdrop() {
  return null;
}
