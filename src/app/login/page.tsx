import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, ssoProviders } from "@/server/auth";
import { MailIcon } from "@/components/graphics";
import { inputClass } from "@/components/room-ui";
import { ProviderGlyph } from "@/components/provider-glyph";
import { SubmitButton } from "@/components/submit-button";
import { Card, Page, SiteNav } from "@/components/ui";
import { safeNext } from "@/lib/safe-next";
import { requestMagicLink, signInWithSso } from "./actions";
import { FormAlert, linkClass } from "./auth-ui";
import { PasswordSignInForm } from "./password-forms";

export const metadata: Metadata = { title: "Sign in · Secret Santa" };

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address doesn't look right.",
  OtherBrowser:
    "This sign-in link was opened in a different browser, has expired or was already used. Request a new link here.",
  Verification: "This sign-in link has expired or was already used. Request a new one.",
  OAuthAccountNotLinked: "This email already signs in another way. Use the method you used the first time.",
  LinkInvalid:
    "That link has expired, was already used, or was opened in a different browser from the one that asked for it.",
  RateLimited: "Too many attempts. Wait 15 minutes, then try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next: rawNext } = await searchParams;
  const next = safeNext(rawNext);
  if (await auth()) redirect(next);
  const message = error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null;
  const sso = ssoProviders();

  return (
    <>
      <SiteNav />
      <Page
        width="narrow"
        eyebrow="Welcome back"
        title={
          <>
            Sign <span className="accent-word">in</span>
          </>
        }
      >
        <Card className="flex flex-col gap-6 p-6 sm:p-8">
          {message && <FormAlert>{message}</FormAlert>}

          {sso.length > 0 && (
            <div className="flex flex-col gap-3">
              {sso.map((p) => (
                <form key={p.id} action={signInWithSso}>
                  <input type="hidden" name="provider" value={p.id} />
                  <input type="hidden" name="next" value={next} />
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
              <div className="flex items-center gap-4 py-1 text-[13px] text-subtle">
                <span className="h-px flex-1 bg-line" />
                or
                <span className="h-px flex-1 bg-line" />
              </div>
            </div>
          )}

          <PasswordSignInForm next={next} />

          <details className="group rounded-2xl bg-white/[0.04] open:pb-5">
            <summary className="cursor-pointer list-none rounded-2xl px-5 py-3.5 text-center text-sm text-muted transition-colors hover:text-foreground">
              No password? Email me a sign-in link instead
            </summary>
            <form action={requestMagicLink} className="flex flex-col gap-4 px-5">
              <input type="hidden" name="next" value={next} />
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-subtle" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  required
                  className={`${inputClass} pl-10`}
                />
              </div>
              <SubmitButton full pendingLabel="Sending…">
                Send link
              </SubmitButton>
              <p className="text-center text-[13px] leading-relaxed text-muted">
                The link works once, for 10 minutes, and only in this browser.
              </p>
            </form>
          </details>

          <p className="text-center text-sm text-muted">
            New here?{" "}
            <Link
              href={next === "/" ? "/login/signup" : `/login/signup?next=${encodeURIComponent(next)}`}
              className={linkClass}
            >
              Create an account
            </Link>
          </p>
        </Card>
      </Page>
    </>
  );
}
