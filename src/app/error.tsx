"use client";

import Link from "next/link";
import { IslandNav, pillGhost, pillPrimary } from "@/components/ui";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <IslandNav>
        <Link href="/" className="text-sm text-muted transition-colors hover:text-foreground">
          Home
        </Link>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
        <div className="card flex flex-col items-start gap-4 p-8">
          <span className="font-mono text-xs text-subtle">Error</span>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Something went wrong</h1>
          <p className="text-sm leading-relaxed text-muted">
            Nothing was spoiled. Try again or return to the home page.
          </p>
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <button type="button" onClick={() => reset()} className={`${pillPrimary} cursor-pointer`}>
              Try again
            </button>
            <Link href="/" className={pillGhost}>
              Go home
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
