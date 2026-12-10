import type { ReactNode } from "react";
import { inputClass } from "@/components/room-ui";
import { Card, Page, SiteNav } from "@/components/ui";

export { linkClass } from "@/components/ui";

/** Labelled input with an inline error. Works in server and client components. */
export function Field({
  label,
  name,
  error,
  hint,
  aside,
  ...input
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  aside?: ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${name}`;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {aside}
      </div>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
        {...input}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[13px] leading-relaxed text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[13px] leading-relaxed text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-2xl bg-accent-soft px-4 py-3.5 text-sm leading-relaxed text-[#ffc2cc]">
      {children}
    </p>
  );
}

/** Page frame shared by the sign-up, confirm, forgot and reset pages. */
export function AuthShell({
  eyebrow,
  title,
  accent,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteNav />
      <Page
        width="narrow"
        eyebrow={eyebrow}
        title={
          <>
            {title} <span className="accent-word">{accent}</span>
          </>
        }
      >
        <Card className="flex flex-col gap-6 p-6 sm:p-8">{children}</Card>
      </Page>
    </>
  );
}
