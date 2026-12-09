import type { Metadata } from "next";
import Link from "next/link";
import { EnvelopeHero } from "@/components/graphics";
import { Bezel, Eyebrow, IslandNav } from "@/components/ui";

export const metadata: Metadata = { title: "Check your email · Secret Santa" };

export default function CheckEmailPage() {
  return (
    <>
      <IslandNav />
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 pb-16 pt-28 sm:px-6">
        <div className="rise">
          <Bezel coreClassName="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-10">
            <EnvelopeHero className="float w-48" />
            <Eyebrow>Link sent</Eyebrow>
            <h1 className="text-4xl font-semibold leading-none tracking-[-0.04em]">
              Check your <span className="font-display font-normal italic text-festive">email</span>
            </h1>
            <p className="leading-relaxed text-muted">
              We sent you a sign-in link. Open it{" "}
              <strong className="font-medium text-foreground">on this device, in this browser</strong> within
              10 minutes.
            </p>
            <Link
              href="/login"
              className="rounded-full px-5 py-2.5 text-sm text-muted shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-[background-color,color,transform] duration-500 ease-spring hover:bg-white/6 hover:text-foreground active:scale-[0.97]"
            >
              Use a different email
            </Link>
          </Bezel>
        </div>
      </main>
    </>
  );
}
