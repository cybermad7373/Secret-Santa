import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { safeNext } from "@/lib/safe-next";
import { AuthShell, linkClass } from "../auth-ui";
import { SignUpForm } from "../password-forms";

export const metadata: Metadata = { title: "Create an account · Secret Santa" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await auth()) redirect(next);
  const loginHref = next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`;

  return (
    <AuthShell eyebrow="New here" title="Create an" accent="account">
      <SignUpForm next={next} />
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={loginHref} className={linkClass}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
