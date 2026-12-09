import type { ReactNode } from "react";
import type { RoomStatus } from "@/domain/lifecycle";

export const inputClass =
  "field h-12 w-full rounded-2xl bg-white/4 px-4 text-base text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] placeholder:text-muted/50 aria-[invalid=true]:shadow-[inset_0_0_0_1px_rgba(255,59,92,0.6)]";

export const textareaClass = inputClass.replace("h-12", "min-h-24 py-3");

export const STATUS_LABELS: Record<RoomStatus, string> = {
  DRAFT: "Draft",
  OPEN: "Open for joining",
  LOCKED: "Roster locked",
  ASSIGNED: "Names drawn",
  GIFT_DROP: "Gift drop",
  COLLECTION: "Collection",
  GUESSING: "Guessing",
  REVEALED: "Revealed",
  ARCHIVED: "Archived",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: RoomStatus }) {
  const tone =
    status === "OPEN"
      ? "bg-pine/15 text-pine"
      : status === "DRAFT"
        ? "bg-gold/15 text-gold"
        : status === "CANCELLED" || status === "ARCHIVED"
          ? "bg-white/6 text-muted"
          : "bg-crimson/15 text-[#ff8a9e]";
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${tone}`}>
      {STATUS_LABELS[status]}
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
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-[#ff8a9e]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted">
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
      ? "bg-crimson/10 text-[#ffc2cc] shadow-[inset_0_0_0_1px_rgba(255,59,92,0.35)]"
      : tone === "success"
        ? "bg-pine/10 text-[#b8f5d0] shadow-[inset_0_0_0_1px_rgba(52,211,153,0.3)]"
        : "bg-white/4 text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]";
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-2xl p-4 text-sm leading-relaxed ${cls}`}
    >
      {children}
    </div>
  );
}
