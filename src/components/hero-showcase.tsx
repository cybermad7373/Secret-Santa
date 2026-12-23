"use client";

import { useState } from "react";
import { CalendarIcon, CheckIcon, EyeOffIcon, GiftIcon, LockIcon, ShieldCheckIcon, SparkleIcon } from "./graphics";

type Tab = "match" | "organizer";

/**
 * Interactive flagship product preview in the hero.
 * Visitors can toggle between a participant's sealed match card (with an interactive
 * wax-seal demo reveal) and the organizer's blindfolded status view.
 */
export function HeroShowcase() {
  const [tab, setTab] = useState<Tab>("match");
  const [unsealed, setUnsealed] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      {/* Warm ambient aura behind the showcase */}
      <div
        aria-hidden
        className="pulse-glow pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(60%_55%_at_50%_30%,rgba(225,29,72,0.28),rgba(232,197,124,0.12)_52%,transparent_76%)] blur-2xl"
      />

      <div className="bezel spotlight relative">
        <div className="bezel-core relative z-[1] flex flex-col gap-5 p-5 sm:p-6">
          {/* Window header + mode switcher */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-crimson/80 shadow-[0_0_10px_rgba(244,63,94,0.7)]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                Design · 2026
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Preview mode"
              className="flex items-center gap-0.5 rounded-full bg-white/[0.045] p-0.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "match"}
                onClick={() => setTab("match")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-300 ease-spring ${
                  tab === "match"
                    ? "bg-white/[0.12] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Your match
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "organizer"}
                onClick={() => setTab("organizer")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-300 ease-spring ${
                  tab === "organizer"
                    ? "bg-white/[0.12] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Organizer
              </button>
            </div>
          </div>

          {tab === "match" ? (
            <div className="flex flex-col gap-4">
              {/* Sealed / Unsealed match stage */}
              <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(180deg,rgba(255,255,255,0.045)_0%,rgba(255,255,255,0.015)_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_0_0_1px_rgba(255,255,255,0.07)]">
                <div
                  aria-hidden
                  className={`pointer-events-none absolute inset-x-0 top-0 h-32 transition-opacity duration-700 ${
                    unsealed
                      ? "bg-[radial-gradient(65%_100%_at_50%_0%,rgba(232,197,124,0.22),transparent)] opacity-100"
                      : "bg-[radial-gradient(65%_100%_at_50%_0%,rgba(225,29,72,0.22),transparent)] opacity-85"
                  }`}
                />

                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
                      You are Secret Santa for
                    </p>
                    <div className="mt-1.5 min-h-[2.6rem] flex items-center">
                      {unsealed ? (
                        <p className="font-display text-4xl leading-none tracking-[-0.01em] text-champagne rise">
                          Maya Lin
                        </p>
                      ) : (
                        <p
                          className="font-mono text-2xl tracking-[0.28em] text-foreground/45 select-none"
                          aria-label="Encrypted recipient name"
                        >
                          ••••••••
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tactile wax seal badge */}
                  <button
                    type="button"
                    onClick={() => setUnsealed((v) => !v)}
                    aria-label={unsealed ? "Seal preview" : "Unseal preview"}
                    className={`seal-sheen group flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-500 ease-spring active:scale-95 ${
                      unsealed
                        ? "bg-gradient-to-br from-[#f6dfa7] via-[#e8c57c] to-[#b88a38] text-[#1a1306] shadow-[0_10px_28px_-6px_rgba(232,197,124,0.55),inset_0_1px_0_rgba(255,255,255,0.6)]"
                        : "bg-gradient-to-br from-[#fb7185] via-[#e11d48] to-[#9f1239] text-white shadow-[0_10px_28px_-6px_rgba(225,29,72,0.7),inset_0_1px_0_rgba(255,255,255,0.4)] hover:scale-105"
                    }`}
                  >
                    {unsealed ? <GiftIcon className="h-5 w-5" /> : <LockIcon className="h-5 w-5" />}
                  </button>
                </div>

                {/* Wishlist preview */}
                <div className="relative mt-5 border-t border-white/[0.07] pt-4">
                  <div className="mb-2.5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-subtle">
                    <span>Wishlist notes</span>
                    <span className="font-mono tabular-nums">$25 – $40</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {unsealed ? (
                      <>
                        <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] text-foreground/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]">
                          Pour-over coffee
                        </span>
                        <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] text-foreground/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)]">
                          Ceramic mugs
                        </span>
                        <span className="rounded-full bg-gold/12 px-2.5 py-1 text-[11px] text-gold-bright shadow-[inset_0_0_0_1px_rgba(232,197,124,0.28)]">
                          Size M
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="h-6 w-24 rounded-full bg-white/[0.05]" />
                        <span className="h-6 w-20 rounded-full bg-white/[0.05]" />
                        <span className="h-6 w-14 rounded-full bg-white/[0.04]" />
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action row */}
              <button
                type="button"
                onClick={() => setUnsealed((v) => !v)}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white/[0.06] text-[13px] font-medium text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-all duration-300 ease-spring hover:bg-white/[0.1] active:scale-[0.985]"
              >
                {unsealed ? (
                  <>
                    <LockIcon className="h-4 w-4 text-muted" />
                    Seal preview again
                  </>
                ) : (
                  <>
                    <SparkleIcon className="h-4 w-4 text-gold" />
                    Unseal demo match
                  </>
                )}
              </button>

              {/* Metadata footer */}
              <div className="flex items-center justify-between px-1 text-[11px] text-subtle">
                <span className="flex items-center gap-1.5">
                  <CalendarIcon className="h-3.5 w-3.5" />
                  Gift drop Dec 18
                </span>
                <span className="flex items-center gap-1.5 text-pine/90">
                  <ShieldCheckIcon className="h-3.5 w-3.5" />
                  Encrypted pair
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Blindfolded organizer stats */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: "Joined", value: "12/12", accent: "text-foreground" },
                  { label: "Seen match", value: "10/12", accent: "text-gold-bright" },
                  { label: "Pairs visible", value: "0", accent: "text-pine" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white/[0.035] px-3 py-3 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
                  >
                    <p className={`font-mono text-lg font-semibold tabular-nums ${stat.accent}`}>
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-subtle">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Masked roster preview */}
              <div className="flex flex-col gap-2 rounded-2xl bg-white/[0.025] p-3.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]">
                {[
                  { name: "Elena R.", seen: true },
                  { name: "Devon K.", seen: true },
                  { name: "Priya S.", seen: false },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between rounded-xl bg-white/[0.025] px-3 py-2 text-[12px]"
                  >
                    <span className="font-medium text-foreground/90">{row.name}</span>
                    <span className="flex items-center gap-1 font-mono text-[11px] text-subtle">
                      <EyeOffIcon className="h-3 w-3" />
                      → ••••
                    </span>
                    {row.seen ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pine/12 px-2 py-0.5 text-[10px] font-medium text-pine">
                        <CheckIcon className="h-3 w-3" />
                        Ready
                      </span>
                    ) : (
                      <span className="rounded-full bg-gold/12 px-2 py-0.5 text-[10px] font-medium text-gold-bright">
                        Pending
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Footer note */}
              <div className="flex items-center justify-between px-1 text-[11px] text-subtle">
                <span className="font-mono tracking-[0.1em]">CODE · HN4K-8R2P</span>
                <span className="flex items-center gap-1.5 text-pine/90">
                  <LockIcon className="h-3.5 w-3.5" />
                  Admin blindfolded
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tiny caption */}
      <p className="mt-3.5 text-center text-[11px] tracking-[0.04em] text-subtle">
        Interactive preview — try switching tabs or unsealing the match
      </p>
    </div>
  );
}
