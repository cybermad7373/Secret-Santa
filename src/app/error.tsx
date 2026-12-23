"use client";

import Link from "next/link";
import { AlertIcon } from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav, pillGhost, pillPrimary } from "@/components/ui";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <IslandNav>
        <Link
          href="/"
          className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-[#fff5e6]/[0.06] hover:text-foreground"
        >
          Home
        </Link>
      </IslandNav>

      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 pb-16 pt-28 sm:px-6">
        <Bezel coreClassName="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-10">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson/14 text-crimson shadow-[inset_0_0_0_1px_rgba(244,63,94,0.3)]">
            <AlertIcon className="h-7 w-7" />
          </span>
          <Eyebrow tone="crimson">Something slipped</Eyebrow>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Quick <span className="font-display font-normal italic text-festive">hiccup</span>
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              Nothing was spoiled and your secrets are still safe. Try refreshing this screen or head back
              home.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button type="button" onClick={() => reset()} className={`${pillPrimary} cursor-pointer`}>
              Try again
            </button>
            <Link href="/" className={pillGhost}>
              Go home
            </Link>
          </div>
        </Bezel>
      </main>
    </>
  );
}
