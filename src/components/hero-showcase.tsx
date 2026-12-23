"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarIcon, CheckIcon, EyeOffIcon, GiftIcon, ShuffleIcon, SparkleIcon } from "./graphics";

type Tab = "draw" | "host";

type Friend = {
  id: string;
  name: string;
  short: string;
  initials: string;
  bg: string;
  note: string;
  budget: string;
  wishes: string[];
  avoid: string;
};

const FRIENDS: Friend[] = [
  {
    id: "maya",
    name: "Maya Lin",
    short: "Maya",
    initials: "ML",
    bg: "from-[#f43f5e] to-[#9f1239]",
    note: "Will cry happy tears over good coffee.",
    budget: "$25–$40",
    wishes: ["Pour-over kit", "Ceramic mug", "Cozy socks"],
    avoid: "No scented candles pls",
  },
  {
    id: "arjun",
    name: "Arjun Rao",
    short: "Arjun",
    initials: "AR",
    bg: "from-[#f0c472] to-[#b87320]",
    note: "Forever borrowing everyone's hoodie.",
    budget: "$25–$40",
    wishes: ["Hot sauce trio", "Hoodie (L)", "Vinyl sleeve"],
    avoid: "Allergic to peanuts",
  },
  {
    id: "priya",
    name: "Priya Nair",
    short: "Priya",
    initials: "PN",
    bg: "from-[#34d399] to-[#0f766e]",
    note: "Still talks about last year's wrapping.",
    budget: "$25–$40",
    wishes: ["Polaroid film", "Matcha tin", "Tote bag"],
    avoid: "Please no mugs (I have 14)",
  },
  {
    id: "devon",
    name: "Devon Cole",
    short: "Devon",
    initials: "DC",
    bg: "from-[#a78bfa] to-[#5b21b6]",
    note: "Always brings the best playlist.",
    budget: "$25–$40",
    wishes: ["Desk plant", "Spicy ramen", "Beanie"],
    avoid: "No glitter cards",
  },
  {
    id: "chloe",
    name: "Chloe Park",
    short: "Chloe",
    initials: "CP",
    bg: "from-[#fb923c] to-[#c2410c]",
    note: "Takes baking way too seriously (we win).",
    budget: "$25–$40",
    wishes: ["Baking whisk", "Vanilla paste", "Recipe book"],
    avoid: "Skip dark chocolate",
  },
  {
    id: "sam",
    name: "Sam Rivera",
    short: "Sam",
    initials: "SR",
    bg: "from-[#38bdf8] to-[#0369a1]",
    note: "Swears they won't guess their Santa.",
    budget: "$25–$40",
    wishes: ["Card game", "Iced tea set", "Notebook"],
    avoid: "No wool scarves",
  },
];

function SantaHatSvg({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M8 25 C10 11, 22 6, 30 14 C33 17, 34 21, 32 24 Z" fill="#d62848" />
      <path
        d="M11 23 C14 14, 21 11, 26 15"
        fill="none"
        stroke="#ff8fa3"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <rect x="6" y="23" width="24" height="6.5" rx="3.25" fill="#f8f2e7" />
      <circle cx="33" cy="23" r="4.2" fill="#f8f2e7" />
    </svg>
  );
}

/**
 * Interactive friend-circle Secret Santa preview.
 * Visitors can literally "shake the hat" and pull a friend's handwritten paper gift tag,
 * or flip to Host view to see how the friend running the game stays unspoiled.
 */
export function HeroShowcase() {
  const [tab, setTab] = useState<Tab>("draw");
  const [drawing, setDrawing] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null);
  const [picked, setPicked] = useState<Friend | null>(FRIENDS[0]);
  const [revealKey, setRevealKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const pullName = () => {
    if (drawing) return;
    setDrawing(true);

    const currentIdx = picked ? FRIENDS.findIndex((f) => f.id === picked.id) : 0;
    const targetIdx = (currentIdx + 1 + Math.floor(Math.random() * (FRIENDS.length - 1))) % FRIENDS.length;
    let step = 0;
    const totalSteps = 10 + ((targetIdx - currentIdx + FRIENDS.length) % FRIENDS.length);

    timerRef.current = window.setInterval(() => {
      step += 1;
      const idx = (currentIdx + step) % FRIENDS.length;
      setHighlightIdx(idx);

      if (step >= totalSteps) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setPicked(FRIENDS[targetIdx]);
        setHighlightIdx(targetIdx);
        setRevealKey((k) => k + 1);
        setDrawing(false);
      }
    }, 72);
  };

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      {/* Warm candlelight halo behind the showcase */}
      <div
        aria-hidden
        className="pulse-glow pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(60%_55%_at_50%_30%,rgba(240,196,114,0.22),rgba(214,40,72,0.16)_52%,transparent_76%)] blur-2xl"
      />

      <div className="bezel spotlight relative">
        <div className="bezel-core relative z-[1] flex flex-col gap-5 p-5 sm:p-6">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SantaHatSvg className={`h-7 w-7 ${drawing ? "wiggle-hat" : ""}`} />
              <div className="leading-tight">
                <p className="text-[12px] font-medium text-foreground">Friday Crew &apos;26</p>
                <p className="text-[10px] text-subtle">6 friends · Dec 20 dinner</p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Preview mode"
              className="flex items-center gap-0.5 rounded-full bg-[#fff5e6]/[0.05] p-0.5 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.09)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "draw"}
                onClick={() => setTab("draw")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-200 ${
                  tab === "draw"
                    ? "bg-[#fff5e6]/[0.14] text-foreground shadow-[inset_0_1px_0_rgba(255,244,224,0.2)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Try draw
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "host"}
                onClick={() => setTab("host")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all duration-200 ${
                  tab === "host"
                    ? "bg-[#fff5e6]/[0.14] text-foreground shadow-[inset_0_1px_0_rgba(255,244,224,0.2)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Host view
              </button>
            </div>
          </div>

          {tab === "draw" ? (
            <div className="flex min-h-[378px] flex-col justify-between gap-4">
              {/* Friend circle selector strip */}
              <div className="grid grid-cols-6 gap-2 py-0.5">
                {FRIENDS.map((f, idx) => {
                  const isActive = drawing ? highlightIdx === idx : picked?.id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        if (drawing) return;
                        setPicked(f);
                        setHighlightIdx(idx);
                        setRevealKey((k) => k + 1);
                      }}
                      className={`group flex cursor-pointer flex-col items-center gap-1.5 transition-transform duration-200 ${
                        isActive ? "scale-105" : "opacity-60 hover:opacity-100"
                      }`}
                      aria-label={`Preview ${f.name}`}
                    >
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white transition-all duration-200 ${f.bg} ${
                          isActive
                            ? "ring-2 ring-gold ring-offset-2 ring-offset-[#14100d] shadow-[0_6px_18px_-4px_rgba(240,196,114,0.5)]"
                            : ""
                        }`}
                      >
                        {f.initials}
                      </span>
                      <span
                        className={`text-[10px] font-medium transition-colors ${
                          isActive ? "text-gold-bright" : "text-subtle"
                        }`}
                      >
                        {f.short}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Cream Paper Gift Tag */}
              {picked && (
                <div
                  key={revealKey}
                  aria-live="polite"
                  className={`paper-tag relative overflow-hidden rounded-2xl p-5 transition-opacity duration-200 ${
                    drawing ? "opacity-65" : "tag-pop opacity-100"
                  }`}
                >
                  {/* Decorative crimson ribbon & brass eyelet */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute right-5 top-0 h-5 w-1.5 bg-[#d62848]/85"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute right-4 top-4 h-3.5 w-3.5 rounded-full bg-[#1a130f] ring-2 ring-[#b8822e]/60"
                  />

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6a4b]">
                    {drawing ? "Shuffling the hat…" : "You got"}
                  </p>

                  <div className="mt-1 flex items-baseline justify-between gap-2 pr-8">
                    <h3 className="font-display text-[2.45rem] italic leading-[0.95] text-[#221510]">
                      {drawing ? "Who is it?" : picked.name}
                    </h3>
                  </div>

                  <p className="mt-2 text-[12.5px] italic text-[#6d523e]">
                    {drawing ? "No peeking until it lands…" : `“${picked.note}”`}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {picked.wishes.map((wish) => (
                      <span
                        key={wish}
                        className="rounded-full bg-[#2a1d17]/[0.07] px-2.5 py-1 text-[11px] font-medium text-[#3b2920]"
                      >
                        {wish}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-[#2a1d17]/10 pt-3 text-[11px] text-[#7a5d47]">
                    <span className="truncate">{picked.avoid}</span>
                    <span className="shrink-0 font-mono text-[10px] font-semibold text-[#a61533]">
                      {picked.budget}
                    </span>
                  </div>
                </div>
              )}

              {/* Interactive button */}
              <button
                type="button"
                onClick={pullName}
                disabled={drawing}
                className="group seal-sheen flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#f75c74] via-[#d62848] to-[#a61533] text-[13.5px] font-medium text-white shadow-[0_12px_28px_-10px_rgba(214,40,72,0.75),inset_0_1px_0_rgba(255,255,255,0.34)] transition-all duration-300 ease-spring hover:-translate-y-px hover:shadow-[0_16px_36px_-10px_rgba(244,63,94,0.88)] active:scale-[0.985] disabled:cursor-wait disabled:opacity-85"
              >
                <ShuffleIcon
                  className={`h-4 w-4 ${drawing ? "animate-spin" : "transition-transform group-hover:rotate-12"}`}
                />
                {drawing ? "Mixing the names…" : "Pull another friend"}
              </button>

              <div className="flex items-center justify-between px-1 text-[11px] text-subtle">
                <span className="flex items-center gap-1.5">
                  <CalendarIcon className="h-3.5 w-3.5" />
                  Gift swap · Dec 20
                </span>
                <span className="flex items-center gap-1.5 text-gold/90">
                  <SparkleIcon className="h-3.5 w-3.5" />
                  Demo preview
                </span>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[378px] flex-col justify-between gap-4">
              {/* Warm host stats */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: "Joined", value: "6/6", accent: "text-foreground" },
                  { label: "Peeked", value: "4/6", accent: "text-gold-bright" },
                  { label: "Spoilers", value: "0", accent: "text-pine" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-[#fff5e6]/[0.04] px-3 py-3 text-center shadow-[inset_0_0_0_1px_rgba(255,240,220,0.08)]"
                  >
                    <p className={`font-mono text-lg font-semibold tabular-nums ${stat.accent}`}>
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-subtle">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Friend roster with hidden targets */}
              <div className="flex flex-col gap-2 rounded-2xl bg-[#fff5e6]/[0.025] p-3 shadow-[inset_0_0_0_1px_rgba(255,240,220,0.08)]">
                {FRIENDS.slice(0, 4).map((f, i) => {
                  const ready = i < 3;
                  return (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl bg-[#fff5e6]/[0.03] px-3 py-2 text-[12px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-semibold text-white ${f.bg}`}
                        >
                          {f.initials}
                        </span>
                        <span className="font-medium text-foreground/90">{f.short}</span>
                      </div>
                      <span className="flex items-center gap-1 font-mono text-[11px] text-subtle">
                        <EyeOffIcon className="h-3 w-3" />→ secret
                      </span>
                      {ready ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-pine/14 px-2 py-0.5 text-[10px] font-medium text-pine">
                          <CheckIcon className="h-3 w-3" />
                          Ready
                        </span>
                      ) : (
                        <span className="rounded-full bg-gold/14 px-2 py-0.5 text-[10px] font-medium text-gold-bright">
                          Waiting
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5 rounded-xl bg-[#fff5e6]/[0.035] px-3.5 py-2.5 text-[11.5px] text-muted shadow-[inset_0_0_0_1px_rgba(255,240,220,0.07)]">
                <GiftIcon className="h-4 w-4 shrink-0 text-gold" />
                <span>Even if you created the room, you only ever see your own match.</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-3.5 text-center text-[11.5px] text-subtle">
        Tap <span className="text-muted">Pull another friend</span> or pick anyone in the circle
      </p>
    </div>
  );
}
