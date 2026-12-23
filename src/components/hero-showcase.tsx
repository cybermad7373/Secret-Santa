"use client";

import { useState } from "react";
import { CheckIcon, EyeOffIcon, GiftIcon, LockIcon, ShuffleIcon } from "./graphics";

type Tab = "match" | "host";

const FRIENDS = [
  {
    name: "Maya Lin",
    initials: "ML",
    tint: "from-[#fb7185] to-[#be123c]",
    budget: "$25–$40",
    wishes: ["Pour-over kit", "Ceramic mug", "Cozy socks"],
    avoid: "No scented candles",
  },
  {
    name: "Arjun Rao",
    initials: "AR",
    tint: "from-[#f5d08a] to-[#b45309]",
    budget: "$25–$40",
    wishes: ["Hot sauce trio", "Hoodie (L)", "Vinyl sleeve"],
    avoid: "Peanut allergy",
  },
  {
    name: "Priya Nair",
    initials: "PN",
    tint: "from-[#34d399] to-[#047857]",
    budget: "$25–$40",
    wishes: ["Polaroid film", "Matcha tin", "Tote bag"],
    avoid: "Please no mugs",
  },
  {
    name: "Sam Rivera",
    initials: "SR",
    tint: "from-[#818cf8] to-[#4338ca]",
    budget: "$25–$40",
    wishes: ["Card game", "Iced tea set", "Notebook"],
    avoid: "No wool scarves",
  },
];

const ROSTER = [
  { name: "Maya", initials: "ML", tint: "from-[#fb7185] to-[#be123c]", ready: true },
  { name: "Arjun", initials: "AR", tint: "from-[#f5d08a] to-[#b45309]", ready: true },
  { name: "Priya", initials: "PN", tint: "from-[#34d399] to-[#047857]", ready: true },
  { name: "Sam", initials: "SR", tint: "from-[#818cf8] to-[#4338ca]", ready: false },
];

const CONFETTI = [
  { tx: "-120px", ty: "-80px", rot: "160deg", c: "#fb7185", size: "h-2 w-2 rounded-full" },
  { tx: "-75px", ty: "-125px", rot: "-140deg", c: "#f5d08a", size: "h-2 w-2 rotate-45" },
  { tx: "-15px", ty: "-135px", rot: "200deg", c: "#34d399", size: "h-1.5 w-3 rounded-full" },
  { tx: "55px", ty: "-128px", rot: "-180deg", c: "#f43f5e", size: "h-2 w-2 rounded-full" },
  { tx: "112px", ty: "-88px", rot: "150deg", c: "#f5d08a", size: "h-2 w-2 rotate-45" },
  { tx: "136px", ty: "-28px", rot: "-120deg", c: "#34d399", size: "h-1.5 w-2.5 rounded-full" },
  { tx: "-134px", ty: "-20px", rot: "130deg", c: "#f5d08a", size: "h-1.5 w-2.5 rounded-full" },
  { tx: "120px", ty: "38px", rot: "190deg", c: "#fb7185", size: "h-2 w-2 rounded-full" },
  { tx: "-116px", ty: "42px", rot: "-160deg", c: "#34d399", size: "h-2 w-2 rotate-45" },
  { tx: "-48px", ty: "-100px", rot: "220deg", c: "#fff6e5", size: "h-1.5 w-1.5 rounded-full" },
  { tx: "42px", ty: "-96px", rot: "-200deg", c: "#fff6e5", size: "h-1.5 w-1.5 rounded-full" },
  { tx: "86px", ty: "-64px", rot: "170deg", c: "#f43f5e", size: "h-1.5 w-2.5 rounded-full" },
];

export function HeroShowcase() {
  const [tab, setTab] = useState<Tab>("match");
  const [flipped, setFlipped] = useState(false);
  const [idx, setIdx] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const friend = FRIENDS[idx];

  const triggerHaptic = () => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(12);
    }
  };

  const handleToggleFlip = () => {
    triggerHaptic();
    setRippleKey((k) => k + 1);
    setFlipped((f) => {
      if (!f) setBurstKey((b) => b + 1);
      return !f;
    });
  };

  const handleNext = () => {
    triggerHaptic();
    setFlipped(false);
    window.setTimeout(() => {
      setIdx((i) => (i + 1) % FRIENDS.length);
      setRippleKey((k) => k + 1);
      setBurstKey((b) => b + 1);
      setFlipped(true);
    }, 320);
  };

  return (
    <div className="mx-auto w-full max-w-[390px]">
      {/* Animated sliding segmented control */}
      <div
        role="tablist"
        aria-label="Preview mode"
        className="glass relative mb-4 grid grid-cols-2 rounded-full p-1"
      >
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            tab === "host" ? "translate-x-full" : "translate-x-0"
          }`}
        />
        <button
          type="button"
          role="tab"
          aria-selected={tab === "match"}
          onClick={() => {
            triggerHaptic();
            setTab("match");
          }}
          className={`relative z-10 h-9 cursor-pointer rounded-full text-[13px] font-medium transition-colors ${
            tab === "match" ? "text-foreground" : "text-muted"
          }`}
        >
          Your match
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "host"}
          onClick={() => {
            triggerHaptic();
            setTab("host");
          }}
          className={`relative z-10 h-9 cursor-pointer rounded-full text-[13px] font-medium transition-colors ${
            tab === "host" ? "text-foreground" : "text-muted"
          }`}
        >
          Host view
        </button>
      </div>

      {tab === "match" ? (
        <div className="flip-scene float-card relative">
          {burstKey > 0 && flipped && (
            <div
              key={burstKey}
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 overflow-visible"
            >
              {CONFETTI.map((p, i) => (
                <span
                  key={i}
                  className={`confetti-piece ${p.size}`}
                  style={{
                    backgroundColor: p.c,
                    ["--tx" as string]: p.tx,
                    ["--ty" as string]: p.ty,
                    ["--rot" as string]: p.rot,
                  }}
                />
              ))}
            </div>
          )}
          <div className={`flip-card min-h-[296px] ${flipped ? "is-flipped" : ""}`}>
            {/* FRONT — Sealed card (tap to flip open) */}
            <button
              type="button"
              onClick={handleToggleFlip}
              aria-label="Tap to reveal demo match"
              className="flip-face glass-strong absolute inset-0 flex w-full cursor-pointer flex-col items-center justify-center gap-5 overflow-hidden rounded-3xl p-6 text-center transition-transform duration-150 active:scale-[0.98]"
            >
              {/* Soft inner ruby glow */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(244,63,94,0.28),transparent)]"
              />

              {/* Animated ripple ring */}
              <div className="relative flex h-20 w-20 items-center justify-center">
                <span
                  key={rippleKey}
                  aria-hidden
                  className="ring-pop pointer-events-none absolute inset-0 rounded-full border border-crimson/60"
                />
                <span className="btn-sheen relative flex h-18 w-18 items-center justify-center rounded-full bg-gradient-to-br from-[#fb7185] via-[#e11d48] to-[#9f1239] text-white shadow-[0_14px_34px_-8px_rgba(225,29,72,0.85),inset_0_1px_0_rgba(255,255,255,0.4)]">
                  <GiftIcon className="h-8 w-8" />
                </span>
              </div>

              <div className="relative space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">Match sealed</p>
                <p className="font-display text-3xl italic text-foreground">Tap to reveal</p>
                <p className="text-xs text-subtle">Interactive 3D demo · no spoilers</p>
              </div>
            </button>

            {/* BACK — Revealed friend card */}
            <div
              aria-live="polite"
              className="flip-face flip-back glass-strong absolute inset-0 flex w-full flex-col justify-between overflow-hidden rounded-3xl p-6"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(245,208,138,0.2),transparent)]"
              />

              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-semibold text-white shadow-lg ${friend.tint}`}
                  >
                    {friend.initials}
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-muted">You got</p>
                    <p className="font-display text-3xl italic leading-none text-foreground">{friend.name}</p>
                  </div>
                </div>
                <span className="rounded-full bg-white/[0.08] px-2.5 py-1 font-mono text-[11px] text-gold">
                  {friend.budget}
                </span>
              </div>

              <div className="relative space-y-2.5 border-y border-white/[0.08] py-4">
                <div className="flex flex-wrap gap-1.5">
                  {friend.wishes.map((w) => (
                    <span
                      key={w}
                      className="rounded-full bg-white/[0.07] px-3 py-1 text-xs font-medium text-foreground/90"
                    >
                      {w}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted">{friend.avoid}</p>
              </div>

              <div className="relative grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleFlip}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white/[0.07] text-xs font-medium text-foreground transition-transform active:scale-95"
                >
                  <LockIcon className="h-3.5 w-3.5 text-muted" />
                  Seal
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#fb7185] to-[#be123c] text-xs font-medium text-white shadow-[0_8px_20px_-8px_rgba(225,29,72,0.8)] transition-transform active:scale-95"
                >
                  <ShuffleIcon className="h-3.5 w-3.5" />
                  Next friend
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-strong rise flex min-h-[296px] flex-col justify-between rounded-3xl p-6">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Joined", value: "4/4", color: "text-foreground" },
              { label: "Opened", value: "3/4", color: "text-gold" },
              { label: "Exposed", value: "0", color: "text-pine" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/[0.045] px-2.5 py-3 text-center">
                <p className={`font-mono text-lg font-semibold ${s.color}`}>{s.value}</p>
                <p className="text-[10px] uppercase tracking-wider text-subtle">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2 py-3">
            {ROSTER.map((p) => (
              <div
                key={p.name}
                className="flex items-center justify-between rounded-2xl bg-white/[0.035] px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-semibold text-white ${p.tint}`}
                  >
                    {p.initials}
                  </span>
                  <span className="font-medium text-foreground">{p.name}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-subtle">
                  <EyeOffIcon className="h-3 w-3" />
                  secret
                </span>
                {p.ready ? (
                  <span className="inline-flex items-center gap-1 text-pine">
                    <CheckIcon className="h-3 w-3" />
                    Ready
                  </span>
                ) : (
                  <span className="text-gold">Pending</span>
                )}
              </div>
            ))}
          </div>

          <p className="text-center text-[11px] text-subtle">Even the host never sees who drew whom.</p>
        </div>
      )}
    </div>
  );
}
