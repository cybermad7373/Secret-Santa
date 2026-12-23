"use client";

import { useState } from "react";
import { CheckIcon, EyeOffIcon, ShuffleIcon } from "./graphics";

type Tab = "match" | "host";

const SAMPLES = [
  {
    name: "Maya Lin",
    initials: "ML",
    budget: "$25–$40",
    note: "Pour-over coffee, ceramic mugs, cozy socks.",
    avoid: "Avoid scented candles",
  },
  {
    name: "Arjun Rao",
    initials: "AR",
    budget: "$25–$40",
    note: "Hot sauce trio, hoodie (L), vinyl sleeves.",
    avoid: "Allergic to peanuts",
  },
  {
    name: "Priya Nair",
    initials: "PN",
    budget: "$25–$40",
    note: "Polaroid film, matcha tin, canvas tote.",
    avoid: "No mugs please",
  },
  {
    name: "Sam Rivera",
    initials: "SR",
    budget: "$25–$40",
    note: "Card games, iced tea set, dotted notebook.",
    avoid: "No wool scarves",
  },
];

const ROSTER = [
  { name: "Maya Lin", ready: true },
  { name: "Arjun Rao", ready: true },
  { name: "Priya Nair", ready: true },
  { name: "Sam Rivera", ready: false },
];

export function HeroShowcase() {
  const [tab, setTab] = useState<Tab>("match");
  const [idx, setIdx] = useState(0);
  const current = SAMPLES[idx];

  return (
    <div className="card w-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
        <span className="text-xs font-medium text-muted">Preview</span>
        <div
          role="tablist"
          aria-label="Preview mode"
          className="inline-flex rounded-md border border-white/[0.08] bg-white/[0.02] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "match"}
            onClick={() => setTab("match")}
            className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "match" ? "bg-white/[0.1] text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            Your match
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "host"}
            onClick={() => setTab("host")}
            className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === "host" ? "bg-white/[0.1] text-foreground" : "text-muted hover:text-foreground"
            }`}
          >
            Host view
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="min-h-[252px] p-5 sm:p-6">
        {tab === "match" ? (
          <div className="flex flex-col gap-5" aria-live="polite">
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs font-semibold text-foreground">
                {current.initials}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-subtle">You are buying for</p>
                <p className="truncate text-xl font-semibold tracking-tight text-foreground">
                  {current.name}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 border-y border-white/[0.06] py-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="shrink-0 text-subtle">Wishlist</span>
                <span className="text-right text-foreground/90">{current.note}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-subtle">Avoid</span>
                <span className="text-muted">{current.avoid}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-subtle">Budget</span>
                <span className="font-mono text-xs text-foreground">{current.budget}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % SAMPLES.length)}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-medium text-foreground transition-colors hover:bg-white/[0.07]"
            >
              <ShuffleIcon className="h-3.5 w-3.5 text-muted" />
              Show another sample
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Joined", value: "4 / 4" },
                { label: "Seen match", value: "3 / 4" },
                { label: "Visible pairs", value: "0" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2.5"
                >
                  <p className="font-mono text-base font-medium tabular-nums text-foreground">{s.value}</p>
                  <p className="text-[11px] text-subtle">{s.label}</p>
                </div>
              ))}
            </div>

            <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.07]">
              {ROSTER.map((person) => (
                <div key={person.name} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-foreground/90">{person.name}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-subtle">
                    <EyeOffIcon className="h-3 w-3" />
                    hidden
                  </span>
                  {person.ready ? (
                    <span className="inline-flex items-center gap-1 text-pine">
                      <CheckIcon className="h-3 w-3" />
                      Ready
                    </span>
                  ) : (
                    <span className="text-muted">Waiting</span>
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs text-subtle">
              Organizers see participation status only — never who drew whom.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
