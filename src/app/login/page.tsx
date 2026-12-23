import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, ssoProviders } from "@/server/auth";
import { AlertIcon, LockIcon, LogoMark, MailIcon, ShieldCheckIcon } from "@/components/graphics";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { Bezel, Eyebrow, IslandNav } from "@/components/ui";
import { requestMagicLink, signInWithSso } from "./actions";

export const metadata: Metadata = { title: "Sign in · Secret Santa" };

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address doesn't look right. Please check and try again.",
  OtherBrowser:
    "This sign-in link was opened in a different browser, has expired, or was already used. Request a new link below.",
  Verification: "This sign-in link has expired or was already used. Request a new one below.",
  OAuthAccountNotLinked:
    "This email already signs in another way. Please use the same provider you used the first time.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await auth()) redirect("/");
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null;
  const sso = ssoProviders();

  return (
    <>
      <IslandNav>
        <Link
          href="/"
          className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
        >
          Back home
        </Link>
      </IslandNav>

      <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col justify-center gap-7 px-4 pb-16 pt-28 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="rise relative">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 scale-150 rounded-full bg-crimson/25 blur-2xl"
            />
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.045] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_0_0_1px_rgba(255,255,255,0.08),0_16px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl">
              <LogoMark className="h-8 w-8" />
            </span>
          </div>

          <div className="rise" style={{ ["--d" as string]: "60ms" }}>
            <Eyebrow tone="gold">Welcome back</Eyebrow>
          </div>

          <h1
            className="rise text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[2.75rem]"
            style={{ ["--d" as string]: "120ms" }}
          >
            Sign in to{" "}
            <span className="font-display font-normal italic text-festive">Secret Santa</span>
          </h1>
          <p
            className="rise max-w-xs text-sm text-muted"
            style={{ ["--d" as string]: "160ms" }}
          >
            Access your rooms, wishlist, and encrypted match securely.
          </p>
        </div>

        {/* Auth Card */}
        <div className="rise" style={{ ["--d" as string]: "220ms" }}>
          <Bezel coreClassName="flex flex-col gap-5 p-6 sm:p-7">
            {message && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl bg-crimson/10 p-3.5 text-sm leading-relaxed text-[#fecdd3] shadow-[inset_0_0_0_1px_rgba(244,63,94,0.32)]"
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
                <div className="flex items-center gap-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-subtle">
                  <span className="h-px flex-1 bg-white/[0.08]" />
                  or continue with email
                  <span className="h-px flex-1 bg-white/[0.08]" />
                </div>
              </div>
            )}

            <form action={requestMagicLink} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-[13px] font-medium text-foreground/90">
                  Work or personal email
                </label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@company.com"
                    required
                    className="field h-12 w-full rounded-xl bg-white/[0.035] pl-11 pr-4 text-[14px] text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] placeholder:text-subtle/75"
                  />
                </div>
              </div>

              <SubmitButton full showArrow pendingLabel="Sending link…">
                Email me a sign-in link
              </SubmitButton>
            </form>
          </Bezel>
        </div>

        {/* Security footer */}
        <div
          className="rise flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-subtle"
          style={{ ["--d" as string]: "280ms" }}
        >
          <span className="inline-flex items-center gap-1.5">
            <LockIcon className="h-3.5 w-3.5 text-pine/90" />
            Single-use link
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheckIcon className="h-3.5 w-3.5 text-gold/90" />
            10-min expiry · Browser-bound
          </span>
        </div>
      </main>
    </>
  );
}
