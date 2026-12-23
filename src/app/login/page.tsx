import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, ssoProviders } from "@/server/auth";
import { AlertIcon, MailIcon } from "@/components/graphics";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { IslandNav } from "@/components/ui";
import { requestMagicLink, signInWithSso } from "./actions";

export const metadata: Metadata = { title: "Sign in · Secret Santa" };

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address doesn't look right. Please try again.",
  OtherBrowser:
    "This sign-in link was opened in a different browser, expired, or was already used. Request a new one below.",
  Verification: "This sign-in link has expired or was already used. Request a new one below.",
  OAuthAccountNotLinked:
    "This email already signs in another way. Please use the same method you used first.",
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

      <main className="mx-auto flex flex-1 w-full max-w-sm flex-col justify-center gap-6 px-4 py-16">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Sign in</h1>
          <p className="text-sm text-muted">Access your rooms, wishlist, and match.</p>
        </div>

        <div className="card flex flex-col gap-5 p-6">
          {message && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-crimson/30 bg-crimson/10 p-3 text-sm text-[#fecdd3]"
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
                <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  required
                  className="field h-11 w-full rounded-lg border border-white/10 bg-white/[0.03] pl-10 pr-3.5 text-sm text-foreground placeholder:text-subtle"
                />
              </div>
            </div>

            <SubmitButton full pendingLabel="Sending…">
              Send sign-in link
            </SubmitButton>
          </form>
        </div>

        <p className="text-center text-xs text-subtle">
          Links work once, expire in 10 minutes, and only open in this browser.
        </p>
      </main>
    </>
  );
}
