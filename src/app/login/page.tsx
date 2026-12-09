import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, ssoProviders } from "@/server/auth";
import { LogoMark, MailIcon } from "@/components/graphics";
import { SubmitButton } from "@/components/submit-button";
import { Bezel, Eyebrow, IslandNav } from "@/components/ui";
import { requestMagicLink, signInWithSso } from "./actions";

export const metadata: Metadata = { title: "Sign in · Secret Santa" };

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address doesn't look right.",
  OtherBrowser:
    "This sign-in link was opened in a different browser, has expired or was already used. Request a new link here.",
  Verification: "This sign-in link has expired or was already used. Request a new one.",
  OAuthAccountNotLinked: "This email already signs in another way. Use the method you used the first time.",
};

function ProviderGlyph({ id }: { id: string }) {
  if (id === "google") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <path
          fill="#4285F4"
          d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8Z"
        />
        <path
          fill="#34A853"
          d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8A11 11 0 0 0 12 23Z"
        />
        <path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.6-2.8Z" />
        <path
          fill="#EA4335"
          d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.1 7.1l3.6 2.8C6.6 7.4 9.1 5.4 12 5.4Z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#F25022" d="M3 3h8.5v8.5H3z" />
      <path fill="#7FBA00" d="M12.5 3H21v8.5h-8.5z" />
      <path fill="#00A4EF" d="M3 12.5h8.5V21H3z" />
      <path fill="#FFB900" d="M12.5 12.5H21V21h-8.5z" />
    </svg>
  );
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await auth()) redirect("/");
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null;
  const sso = ssoProviders();

  return (
    <>
      <IslandNav />
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="rise relative">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 scale-150 rounded-full bg-crimson/30 blur-2xl"
            />
            <span className="float flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-white/5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
              <LogoMark className="h-9 w-9" />
            </span>
          </div>
          <div className="rise" style={{ ["--d" as string]: "80ms" }}>
            <Eyebrow>Welcome back</Eyebrow>
          </div>
          <h1
            className="rise text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-5xl"
            style={{ ["--d" as string]: "160ms" }}
          >
            Sign in to <span className="font-display font-normal italic text-festive">Secret Santa</span>
          </h1>
        </div>

        <div className="rise" style={{ ["--d" as string]: "260ms" }}>
          <Bezel coreClassName="flex flex-col gap-6 p-6 sm:p-8">
            {message && (
              <p
                role="alert"
                className="rounded-2xl bg-crimson/10 p-4 text-sm leading-relaxed text-[#ffc2cc] shadow-[inset_0_0_0_1px_rgba(255,59,92,0.35)]"
              >
                {message}
              </p>
            )}

            {sso.length > 0 && (
              <div className="flex flex-col gap-3">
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
                <div className="flex items-center gap-4 py-1 text-[10px] uppercase tracking-[0.22em] text-muted">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15" />
                  or
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15" />
                </div>
              </div>
            )}

            <form action={requestMagicLink} className="flex flex-col gap-4">
              <label htmlFor="email" className="text-sm font-medium">
                Email me a sign-in link
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  required
                  className="field h-14 w-full rounded-full bg-white/4 pl-13 pr-5 text-base text-foreground shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] placeholder:text-muted/50"
                />
              </div>
              <SubmitButton full pendingLabel="Sending…">
                Send link
              </SubmitButton>
              <p className="text-center text-xs leading-relaxed text-muted">
                The link works once, for 10 minutes, and only in this browser.
              </p>
            </form>
          </Bezel>
        </div>
      </main>
    </>
  );
}
