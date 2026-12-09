import "server-only";
import { env } from "@/server/env";
import { log } from "@/server/log";

/**
 * Sends the login email. This is the only email that may carry a login token
 * (CLAUDE.md). It contains nothing about rooms or matches.
 */
export async function sendMagicLinkEmail(to: string, url: string): Promise<void> {
  const e = env();
  const subject = "Your Secret Santa sign-in link";
  const text = [
    "Use this link to sign in to Secret Santa. It works once, for 10 minutes,",
    "and only in the browser where you asked for it.",
    "",
    url,
    "",
    "If you did not ask for this, ignore this email.",
  ].join("\n");

  if (e.EMAIL_TRANSPORT === "console") {
    if (e.NODE_ENV === "production") throw new Error("Console email transport is not allowed in production");
    // Development only: print the link so you can click it.
    console.info(`\n[email:console] to=${to} subject="${subject}"\n${url}\n`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: e.EMAIL_FROM, to, subject, text }),
  });
  if (!res.ok) {
    log.error({ status: res.status }, "magic link email failed");
    throw new Error("Could not send sign-in email");
  }
}
