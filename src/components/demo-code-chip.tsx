"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./graphics";

export function DemoCodeChip({ code = "HOLLY-8R" }: { code?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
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
      className={`group inline-flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 font-mono text-sm tracking-[0.14em] transition-all duration-200 active:scale-[0.98] ${
        copied
          ? "bg-pine/14 text-pine shadow-[inset_0_0_0_1px_rgba(52,211,153,0.35)]"
          : "bg-[#fff5e6]/[0.05] text-foreground shadow-[inset_0_0_0_1px_rgba(250,224,168,0.18)] hover:bg-[#fff5e6]/[0.09]"
      }`}
      aria-label={`Copy demo room code ${code}`}
    >
      <span className="tabular-nums">{copied ? "COPIED!" : code}</span>
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 text-pine" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 text-muted transition-colors group-hover:text-foreground" />
      )}
    </button>
  );
}
