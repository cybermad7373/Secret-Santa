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

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
        <div className="card flex flex-col items-center gap-5 p-8 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-foreground">
            <MailIcon className="h-5 w-5" />
          </span>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Check your email</h1>
            <p className="text-sm leading-relaxed text-muted">
              We sent you a one-time sign-in link. Open it in this same browser within 10 minutes.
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
