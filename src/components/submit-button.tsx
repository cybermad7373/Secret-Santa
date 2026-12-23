"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { ArrowIcon } from "./graphics";
import { pillGhost, pillLight, pillPrimary } from "./ui";

export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  icon,
  full = false,
  showArrow = false,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "light" | "ghost";
  icon?: ReactNode;
  full?: boolean;
  showArrow?: boolean;
}) {
  const { pending } = useFormStatus();
  const base = variant === "primary" ? pillPrimary : variant === "light" ? pillLight : pillGhost;
  const spinnerBorder =
    variant === "light" ? "border-black/20 border-t-black" : "border-white/30 border-t-white";

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${base} ${full ? "w-full sm:w-full" : ""} cursor-pointer disabled:cursor-progress disabled:opacity-70`}
    >
      {pending ? (
        <span className={`h-4 w-4 animate-spin rounded-full border-[1.75px] ${spinnerBorder}`} />
      ) : (
        icon
      )}
      <span>{pending ? (pendingLabel ?? "Working…") : children}</span>
      {!pending && showArrow && <ArrowIcon className="h-4 w-4" />}
    </button>
  );
}
