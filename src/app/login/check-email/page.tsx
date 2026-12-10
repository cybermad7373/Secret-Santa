import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon } from "@/components/graphics";
import { Card, SiteNav, buttonSecondary } from "@/components/ui";

export const metadata: Metadata = { title: "Check your email · Secret Santa" };

// Sign-up and reset copy is worded so it does not reveal whether an account exists.
const COPY = {
  link: {
    eyebrow: "Link sent",
    body: "We sent you a sign-in link.",
    minutes: 10,
    back: "Use a different email",
    href: "/login",
  },
  signup: {
    eyebrow: "Almost there",
    body: "We sent you an email to finish signing up.",
    minutes: 30,
    back: "Start over",
    href: "/login/signup",
  },
  reset: {
    eyebrow: "Check your inbox",
    body: "If an account with a password uses that email, we sent it a reset link.",
    minutes: 15,
    back: "Back to sign in",
    href: "/login",
  },
} as const;

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const copy = kind === "signup" || kind === "reset" ? COPY[kind] : COPY.link;

  return (
    <>
      <SiteNav />
      <main
        id="main"
        className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-24 pt-12 sm:px-6 sm:pt-16"
      >
        <div className="rise">
          <Card className="flex flex-col items-center gap-5 px-6 py-12 text-center sm:px-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <MailIcon className="h-7 w-7" />
            </span>
            <p className="text-sm font-semibold text-accent">{copy.eyebrow}</p>
            <h1 className="-mt-2 text-3xl font-semibold tracking-[-0.03em]">
              Check your <span className="accent-word">email</span>
            </h1>
            <p className="text-[15px] leading-relaxed text-muted">
              {copy.body} Open the link{" "}
              <strong className="font-medium text-foreground">on this device, in this browser</strong> within{" "}
              {copy.minutes} minutes.
            </p>
            <Link href={copy.href} className={`${buttonSecondary} mt-2`}>
              {copy.back}
            </Link>
          </Card>
        </div>
      </main>
    </>
  );
}
