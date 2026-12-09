"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { IconWell, pillGhost, pillPrimary } from "./ui";

/** Form submit pill with a pending spinner; disables itself while the action runs. */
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
      className={`${variant === "primary" ? pillPrimary : pillGhost} ${full ? "sm:w-full" : ""} disabled:cursor-progress disabled:opacity-80`}
    >
      <span className="flex items-center gap-3">
        {icon}
        {pending ? (pendingLabel ?? "Working…") : children}
      </span>
      <IconWell tone={variant === "primary" ? "light" : "dark"}>
        {pending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-white/30 border-t-white" />
        ) : undefined}
      </IconWell>
    </button>
  );
}
