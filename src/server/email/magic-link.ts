import "server-only";
import { sendEmail } from "./send";

/**
 * Sends the login email. This is the only email that may carry a login token
 * (CLAUDE.md). It contains nothing about rooms or matches.
 */
export async function sendMagicLinkEmail(to: string, url: string): Promise<void> {
  const text = [
    "Use this link to sign in to Secret Santa. It works once, for 10 minutes,",
    "and only in the browser where you asked for it.",
    "",
    url,
    "",
    "If you did not ask for this, ignore this email.",
  ].join("\n");

  await sendEmail({ to, subject: "Your Secret Santa sign-in link", text });
}
