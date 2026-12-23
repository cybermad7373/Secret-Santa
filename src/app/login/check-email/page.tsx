import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon } from "@/components/graphics";
import { IslandNav, pillGhost } from "@/components/ui";

export const metadata: Metadata = { title: "Check your email · Secret Santa" };

export default function CheckEmailPage() {
  return (
    <>
      <IslandNav>
        <Link href="/login" className="text-sm text-muted transition-colors hover:text-foreground">
          Sign in
        </Link>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center px-4 py-12">
        <div className="rise glass-strong flex flex-col items-center gap-5 rounded-3xl p-8 text-center">
          <span className="btn-sheen flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fb7185] via-[#e11d48] to-[#9f1239] text-white shadow-[0_12px_30px_-8px_rgba(225,29,72,0.8)]">
            <MailIcon className="h-6 w-6" />
          </span>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
            <p className="text-sm leading-relaxed text-muted">
              We sent a one-time sign-in link. Open it in this same browser within 10 minutes.
            </p>
          </div>

          <Link href="/login" className={`${pillGhost} w-full sm:w-full`}>
            Use a different email
          </Link>
        </div>
      </main>
    </>
  );
}
