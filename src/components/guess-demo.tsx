"use client";

import { useState } from "react";
import { CheckIcon, SparkleIcon } from "./graphics";

const CANDIDATES = [
  { id: "maya", name: "Maya", initials: "ML", bg: "from-[#f43f5e] to-[#9f1239]" },
  { id: "arjun", name: "Arjun", initials: "AR", bg: "from-[#f0c472] to-[#b87320]" },
  { id: "priya", name: "Priya", initials: "PN", bg: "from-[#34d399] to-[#0f766e]" },
  { id: "devon", name: "Devon", initials: "DC", bg: "from-[#a78bfa] to-[#5b21b6]" },
];

const ANSWER_ID = "priya";

/**
 * Playful interactive clue-guessing card inside the landing page.
 * Lets friends experience the guessing-night thrill in one click.
 */
export function GuessDemo() {
  const [guess, setGuess] = useState<string | null>(null);
  const isRight = guess === ANSWER_ID;

  return (
    <div className="paper-tag relative w-full max-w-md rounded-2xl p-5 sm:p-6">
      {/* Subtle tape accent */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-1.5deg] rounded-[3px] bg-[#efe1cb]/85 shadow-sm ring-1 ring-[#b8976a]/25"
      />

      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a6a4b]">
          A clue from your Santa
        </p>
        <span className="font-mono text-[10px] font-semibold text-[#a61533]">
          {guess ? (isRight ? "Nailed it!" : "Try again") : "Tap to guess"}
        </span>
      </div>

      <p className="mt-2 font-display text-[1.7rem] italic leading-[1.18] text-[#221510]">
        &ldquo;I definitely know your go-to late-night takeout order.&rdquo;
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CANDIDATES.map((c) => {
          const picked = guess === c.id;
          const correctPicked = picked && c.id === ANSWER_ID;
          const wrongPicked = picked && c.id !== ANSWER_ID;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setGuess(c.id)}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl px-2 py-2.5 text-center transition-all duration-200 active:scale-95 ${
                correctPicked
                  ? "bg-[#0f766e]/14 ring-2 ring-[#0f766e]"
                  : wrongPicked
                    ? "bg-[#d62848]/10 ring-1 ring-[#d62848]/50"
                    : "bg-[#2a1d17]/[0.05] hover:bg-[#2a1d17]/[0.1]"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-semibold text-white shadow-sm ${c.bg}`}
              >
                {correctPicked ? <CheckIcon className="h-4 w-4" /> : c.initials}
              </span>
              <span className="text-[11px] font-semibold text-[#2a1d17]">{c.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 min-h-[1.35rem] border-t border-[#2a1d17]/10 pt-3 text-[11.5px] font-medium">
        {isRight ? (
          <span className="flex items-center gap-1.5 text-[#0f766e]">
            <SparkleIcon className="h-3.5 w-3.5" />
            Plot twist — it was Priya! (Spicy ramen remembers.)
          </span>
        ) : guess ? (
          <span className="text-[#a61533]">Not quite — think who shares fries at midnight.</span>
        ) : (
          <div className="flex items-center justify-between text-[#7a5d47]">
            <span>Guessing closes Friday · 8 PM</span>
            <span className="text-[#a61533]">Demo clue</span>
          </div>
        )}
      </div>
    </div>
  );
}
