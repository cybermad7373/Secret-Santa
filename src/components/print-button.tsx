"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-[#c8102e] px-5 py-2 text-sm font-medium text-white transition-transform active:scale-[0.97]"
    >
      Print poster
    </button>
  );
}
