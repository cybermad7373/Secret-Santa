import type { ReactNode } from "react";
import type { RoomStatus } from "@/domain/lifecycle";

export const inputClass =
  "h-11 w-full rounded-xl bg-surface px-3.5 text-[15px] text-foreground shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)] outline-none transition-shadow duration-200 placeholder:text-subtle focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_4px_color-mix(in_oklab,var(--accent)_14%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--accent)]";

export const textareaClass = inputClass.replace("h-11", "min-h-24 py-2.5");

export const STATUS_LABELS: Record<RoomStatus, string> = {
  DRAFT: "Draft",
  OPEN: "Open for joining",
  LOCKED: "Frozen",
  ASSIGNED: "Names drawn",
  REVEALED: "Revealed",
  ARCHIVED: "Closed",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: RoomStatus }) {
  const dot =
    status === "OPEN"
      ? "bg-success"
      : status === "DRAFT"
        ? "bg-[#c98a1b]"
        : status === "CANCELLED" || status === "ARCHIVED"
          ? "bg-subtle"
          : "bg-accent";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 text-xs font-medium text-foreground">
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Small done / not-yet chip for host status lists. */
export function StatusPill({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        done ? "bg-success-soft text-[#b8f0d2]" : "bg-white/[0.05] text-subtle"
      }`}
    >
      <span aria-hidden>{done ? "✓" : "–"}</span>
      {children}
      <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
    </span>
  );
}

/** Label + control + hint/error, with the error wired to the control via aria. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[13px] text-accent">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Notice({
  tone = "info",
  children,
}: {
  tone?: "info" | "error" | "success";
  children: ReactNode;
}) {
  const cls =
    tone === "error"
      ? "bg-accent-soft text-[#ffc2cc]"
      : tone === "success"
        ? "bg-success-soft text-[#b8f0d2]"
        : "bg-white/[0.04] text-muted";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${cls}`}
    >
      {children}
    </div>
  );
}
