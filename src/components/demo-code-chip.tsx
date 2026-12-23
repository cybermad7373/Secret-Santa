"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./graphics";

export function DemoCodeChip({ code = "HOLLY-8R" }: { code?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(10);
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked; ignore silently.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs tracking-wider text-foreground transition-colors hover:bg-white/[0.07]"
      aria-label={`Copy sample room code ${code}`}
    >
      <span className="tabular-nums">{copied ? "Copied" : code}</span>
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 text-pine" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 text-muted" />
      )}
    </button>
  );
}
