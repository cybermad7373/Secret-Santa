"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonPrimary, buttonSecondary } from "./ui";

/** Form submit button with a pending spinner; disables itself while the action runs. */
export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  icon,
  full = false,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "ghost";
  icon?: ReactNode;
  full?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${variant === "primary" ? buttonPrimary : buttonSecondary} ${full ? "sm:w-full" : ""} disabled:cursor-progress`}
    >
      {pending ? (
        <span
          aria-hidden
          className={`h-4 w-4 animate-spin rounded-full border-[1.5px] ${
            variant === "primary"
              ? "border-background/30 border-t-background"
              : "border-white/20 border-t-foreground"
          }`}
        />
      ) : (
        icon
      )}
      {pending ? (pendingLabel ?? "Working…") : children}
    </button>
  );
}
