import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { SubmitButton } from "@/components/submit-button";
import { tokenField } from "@/lib/auth-forms";
import { safeNext } from "@/lib/safe-next";
import { NONCE_COOKIES } from "@/server/auth/auth-tokens";
import { linkIsValid } from "@/server/auth/password-accounts";
import { AuthShell, linkClass } from "../auth-ui";
import { confirmSignupAction } from "../password-actions";

// The token is in the URL: keep it out of Referer headers.
export const metadata: Metadata = { title: "Confirm your account · Secret Santa", referrer: "no-referrer" };

/**
 * Confirmation needs a button press (a POST). Opening the link only shows
 * this page, so mail scanners that prefetch links cannot use it up.
 */
export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string }>;
}) {
  const { token: raw, next: rawNext } = await searchParams;
  const token = tokenField.safeParse(raw);
  const nonce = (await cookies()).get(NONCE_COOKIES.SIGNUP)?.value;
  const valid = token.success && (await linkIsValid("SIGNUP", token.data, nonce));

  if (!valid) {
    return (
      <AuthShell eyebrow="Link not valid" title="Let's try" accent="again">
        <p className="text-[15px] leading-relaxed text-muted">
          This confirmation link has expired, was already used, or was opened in a different browser from the
          one you signed up in.
        </p>
        <Link href="/login/signup" className={linkClass}>
          Sign up again
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Almost there" title="Confirm your" accent="account">
      <p className="text-[15px] leading-relaxed text-muted">
        Press the button to finish creating your account and sign in.
      </p>
      <form action={confirmSignupAction}>
        <input type="hidden" name="token" value={token.data} />
        <input type="hidden" name="next" value={safeNext(rawNext)} />
        <SubmitButton full pendingLabel="Confirming…">
          Confirm and sign in
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
