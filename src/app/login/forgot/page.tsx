import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, linkClass } from "../auth-ui";
import { ForgotPasswordForm } from "../password-forms";

export const metadata: Metadata = { title: "Forgot password · Secret Santa" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="Password help" title="Reset your" accent="password">
      <p className="text-sm leading-relaxed text-muted">
        Enter the email you signed up with. If it has a password, we&apos;ll send a link to choose a new one.
      </p>
      <ForgotPasswordForm />
      <p className="text-center text-sm text-muted">
        <Link href="/login" className={linkClass}>
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
