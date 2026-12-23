"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./graphics";

export function DemoCodeChip({ code = "HN4K-8R2P" }: { code?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in some contexts; ignore silently.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="group inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-white/[0.045] px-3.5 py-2 font-mono text-sm tracking-[0.14em] text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-all duration-200 hover:bg-white/[0.08] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] active:scale-[0.98]"
      aria-label={`Copy demo room code ${code}`}
    >
      <span>{code}</span>
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 text-pine" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-foreground" />
      )}
    </button>
  );
}
