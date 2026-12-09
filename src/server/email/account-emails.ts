import "server-only";
import { sendEmail } from "./send";

/**
 * Account emails for email + password sign-in. Like the magic-link email,
 * the confirm and reset emails are login emails and may carry a single-use
 * token (CLAUDE.md). None of them mentions rooms, names or matches.
 */

const IGNORE = "If you did not ask for this, ignore this email. Nothing changes until the link is used.";

export async function sendSignupConfirmEmail(to: string, url: string): Promise<void> {
  const text = [
    "Confirm your email to finish creating your Secret Santa password.",
    "The link works once, for 30 minutes, and only in the browser where you signed up.",
    "",
    url,
    "",
    IGNORE,
  ].join("\n");
  await sendEmail({ to, subject: "Confirm your Secret Santa account", text });
}

/** Sent instead of a confirm link when the address already has a password. No token. */
export async function sendAlreadyRegisteredEmail(to: string, loginUrl: string): Promise<void> {
  const text = [
    "Someone tried to create a Secret Santa account with this email address,",
    "but it already has a password.",
    "",
    `To sign in, go to ${loginUrl}`,
    'Forgot your password? Use "Forgot password?" on that page.',
    "",
    "If this wasn't you, no action is needed.",
  ].join("\n");
  await sendEmail({ to, subject: "You already have a Secret Santa account", text });
}

export async function sendPasswordResetEmail(to: string, url: string): Promise<void> {
  const text = [
    "Use this link to choose a new Secret Santa password.",
    "It works once, for 15 minutes, and only in the browser where you asked for it.",
    "",
    url,
    "",
    IGNORE,
  ].join("\n");
  await sendEmail({ to, subject: "Reset your Secret Santa password", text });
}

/** Sent instead of a reset link when the account signs in without a password. No token. */
export async function sendNoPasswordEmail(to: string, loginUrl: string): Promise<void> {
  const text = [
    "Someone asked to reset the Secret Santa password for this email address,",
    "but this account has no password. It signs in with Google, Microsoft or an emailed sign-in link.",
    "",
    `Sign in at ${loginUrl}`,
    'To add a password, use "Create an account" there with this email address.',
    "",
    "If this wasn't you, no action is needed.",
  ].join("\n");
  await sendEmail({ to, subject: "About your Secret Santa sign-in", text });
}

export async function sendPasswordChangedEmail(to: string, loginUrl: string): Promise<void> {
  const text = [
    "Your Secret Santa password was just changed, and you were signed out on all other devices.",
    "",
    `If this wasn't you, reset your password now at ${loginUrl} using "Forgot password?".`,
  ].join("\n");
  await sendEmail({ to, subject: "Your Secret Santa password was changed", text });
}
