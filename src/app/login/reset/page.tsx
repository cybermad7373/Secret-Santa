import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { tokenField } from "@/lib/auth-forms";
import { NONCE_COOKIES } from "@/server/auth/auth-tokens";
import { linkIsValid } from "@/server/auth/password-accounts";
import { AuthShell, linkClass } from "../auth-ui";
import { ResetPasswordForm } from "../password-forms";

// The token is in the URL: keep it out of Referer headers.
export const metadata: Metadata = { title: "Choose a new password · Secret Santa", referrer: "no-referrer" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const token = tokenField.safeParse((await searchParams).token);
  const nonce = (await cookies()).get(NONCE_COOKIES.PASSWORD_RESET)?.value;
  const valid = token.success && (await linkIsValid("PASSWORD_RESET", token.data, nonce));

  if (!valid) {
    return (
      <AuthShell eyebrow="Link not valid" title="Let's try" accent="again">
        <p className="text-[15px] leading-relaxed text-muted">
          This reset link has expired, was already used, or was opened in a different browser from the one
          where you asked for it.
        </p>
        <Link href="/login/forgot" className={linkClass}>
          Send a new reset link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Password help" title="Choose a new" accent="password">
      <ResetPasswordForm token={token.data} />
    </AuthShell>
  );
}
