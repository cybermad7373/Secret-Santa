"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-[#1d1d1f] px-5 py-2 text-sm font-medium text-white transition-transform active:scale-[0.98]"
    >
      Print poster
    </button>
  );
}
