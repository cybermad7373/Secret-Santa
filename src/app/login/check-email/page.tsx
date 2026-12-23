import type { Metadata } from "next";
import Link from "next/link";
import { EnvelopeHero, ShieldCheckIcon } from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav } from "@/components/ui";

export const metadata: Metadata = { title: "Check your email · Secret Santa" };

export default function CheckEmailPage() {
  return (
    <>
      <IslandNav>
        <Link
          href="/login"
          className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
        >
          Back to sign in
        </Link>
      </IslandNav>

      <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-center gap-6 px-4 pb-16 pt-28 sm:px-6">
        <div className="rise">
          <Bezel coreClassName="flex flex-col items-center gap-6 px-6 py-11 text-center sm:px-9 sm:py-12">
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 scale-125 rounded-full bg-crimson/20 blur-2xl"
              />
              <EnvelopeHero className="float-subtle w-44" />
            </div>

            <Eyebrow tone="pine">Link sent</Eyebrow>

            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-semibold leading-none tracking-[-0.04em] sm:text-4xl">
                Check your <span className="font-display font-normal italic text-festive">inbox</span>
              </h1>
              <p className="text-sm leading-relaxed text-muted">
                We sent you a secure, one-time sign-in link. Open it{" "}
                <strong className="font-medium text-foreground">in this same browser</strong> within 10
                minutes.
              </p>
            </div>

            {/* Crisp micro-steps */}
            <div className="flex w-full flex-col gap-2 rounded-2xl bg-white/[0.025] p-4 text-left shadow-[inset_0_0_0_1px_rgba(255,255,255,0.065)]">
              {[
                { n: "1", text: "Open your email app on this device" },
                { n: "2", text: "Look for a message from Secret Santa" },
                { n: "3", text: "Tap the link to finish signing in" },
              ].map((step) => (
                <div key={step.n} className="flex items-center gap-3 text-[13px] text-muted">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.06] font-mono text-[10px] font-medium text-gold">
                    {step.n}
                  </span>
                  <span>{step.text}</span>
                </div>
              ))}
            </div>

            <div className="flex w-full flex-col gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white/[0.06] px-5 text-[13px] font-medium text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-all duration-200 hover:bg-white/[0.1] active:scale-[0.985]"
              >
                Use a different email
              </Link>
              <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-subtle">
                <ShieldCheckIcon className="h-3.5 w-3.5 text-pine/80" />
                Forwarded links won&apos;t work on other browsers
              </p>
            </div>
          </Bezel>
        </div>
      </main>
    </>
  );
}
