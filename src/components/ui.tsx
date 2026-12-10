import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "./graphics";

/* ---------- Buttons ---------- */

const buttonBase =
  "magnetic inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium tracking-[-0.01em] transition-[background-color,box-shadow,transform,scale,opacity] duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 sm:w-auto";

export const buttonPrimary = `${buttonBase} bg-foreground text-background hover:bg-white`;

export const buttonSecondary = `${buttonBase} bg-surface text-foreground shadow-[inset_0_0_0_1px_var(--line)] hover:bg-white/[0.06] hover:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]`;

/** Small secondary action, e.g. inside a card row. */
export const buttonSmall =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-white/[0.07] px-4 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-white/[0.11] active:scale-[0.98]";

/** Quiet text-only action in nav bars and card footers. */
export const textAction =
  "rounded-full px-3 py-1.5 text-sm text-muted transition-colors duration-200 hover:bg-white/[0.06] hover:text-foreground";

export const linkClass = "font-medium text-accent underline-offset-4 transition-colors hover:underline";

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link href={href} className={variant === "primary" ? buttonPrimary : buttonSecondary}>
      {children}
    </Link>
  );
}

/* ---------- Type ---------- */

/** Small coloured kicker above a headline. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold tracking-[-0.005em] text-accent">{children}</p>;
}

/** Field-group label inside a card. */
export function Label({ children }: { children: ReactNode }) {
  return <span className="text-[13px] font-medium text-muted">{children}</span>;
}

/* ---------- Surfaces ---------- */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`spotlight reveal rounded-[22px] bg-surface shadow-[0_0_0_1px_var(--line),0_24px_60px_-30px_rgb(0_0_0/0.6)] ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------- Page chrome ---------- */

/** Sticky translucent top bar, as on most Apple pages. */
export function SiteNav({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-background/80 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-6 px-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
          <LogoMark className="h-6 w-6" />
          Secret Santa
        </Link>
        <div className="flex items-center gap-1">{children}</div>
      </nav>
    </header>
  );
}

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={textAction}>
      {children}
    </Link>
  );
}

/** Standard content column with a page heading. */
export function Page({
  eyebrow,
  title,
  description,
  width = "default",
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  width?: "narrow" | "default";
  children: ReactNode;
}) {
  return (
    <main
      id="main"
      className={`mx-auto flex w-full flex-1 flex-col gap-8 px-5 pb-24 pt-12 sm:px-6 sm:pt-16 ${
        width === "narrow" ? "max-w-md" : "max-w-3xl"
      }`}
    >
      <header className="rise flex flex-col gap-3">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="break-words text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        {description && <div className="max-w-xl text-[17px] leading-relaxed text-muted">{description}</div>}
      </header>
      {children}
    </main>
  );
}
