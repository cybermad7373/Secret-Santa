import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, ssoProviders } from "@/server/auth";
import { AlertIcon, GiftIcon, MailIcon } from "@/components/graphics";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { IslandNav } from "@/components/ui";
import { requestMagicLink, signInWithSso } from "./actions";

export const metadata: Metadata = { title: "Sign in · Secret Santa" };

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address doesn't look right. Please try again.",
  OtherBrowser:
    "This sign-in link was opened in another browser, expired, or was already used. Request a new one.",
  Verification: "This sign-in link has expired or was already used. Request a new one.",
  OAuthAccountNotLinked: "This email already signs in another way. Use the same method you used first.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await auth()) redirect("/");
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null;
  const sso = ssoProviders();

  return (
    <>
      <IslandNav>
        <Link href="/" className="text-sm text-muted transition-colors hover:text-foreground">
          Back
        </Link>
      </IslandNav>

      <main className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center gap-6 px-4 py-12">
        <div className="rise flex flex-col items-center gap-3 text-center">
          <span className="btn-sheen flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fb7185] via-[#e11d48] to-[#9f1239] text-white shadow-[0_12px_30px_-8px_rgba(225,29,72,0.8)]">
            <GiftIcon className="h-7 w-7" />
          </span>
          <h1 className="text-3xl font-semibold tracking-[-0.03em]">Jump in</h1>
          <p className="text-sm text-muted">Sign in to view your rooms and reveal your match.</p>
        </div>

        <div
          className="rise glass-strong flex flex-col gap-5 rounded-3xl p-6"
          style={{ ["--d" as string]: "80ms" }}
        >
          {message && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-crimson/30 bg-crimson/10 p-3.5 text-sm text-[#fecdd3]"
            >
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
              <span>{message}</span>
            </div>
          )}

          {sso.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {sso.map((p) => (
                <form key={p.id} action={signInWithSso}>
                  <input type="hidden" name="provider" value={p.id} />
                  <SubmitButton
                    variant="ghost"
                    full
                    icon={<ProviderGlyph id={p.id} />}
                    pendingLabel="Redirecting…"
                  >
                    Continue with {p.name}
                  </SubmitButton>
                </form>
              ))}
              <div className="flex items-center gap-3 py-1 text-xs text-subtle">
                <span className="h-px flex-1 bg-white/[0.08]" />
                or
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>
            </div>
          )}

          <form action={requestMagicLink} className="flex flex-col gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-muted">
                Email address
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  required
                  className="field h-12 w-full rounded-full border border-white/10 bg-white/[0.04] pl-11 pr-4 text-[15px] text-foreground placeholder:text-subtle"
                />
              </div>
            </div>

            <SubmitButton full showArrow pendingLabel="Sending…">
              Send sign-in link
            </SubmitButton>
          </form>
        </div>

        <p className="rise text-center text-xs text-subtle" style={{ ["--d" as string]: "140ms" }}>
          Single-use link · Expires in 10 minutes · Same browser only
        </p>
      </main>
    </>
  );
}
