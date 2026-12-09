import { COMMON_PASSWORDS } from "./common-passwords";

/**
 * Password rules for email + password accounts (SPEC §2), following
 * NIST SP 800-63B: length over composition rules, a blocklist of common and
 * context-specific passwords, no forced rotation. Pure: no I/O.
 */

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

export type PasswordProblem = "TOO_SHORT" | "TOO_LONG" | "COMMON" | "CONTEXT";

export const PASSWORD_MESSAGES: Record<PasswordProblem, string> = {
  TOO_SHORT: `Use at least ${PASSWORD_MIN} characters. A few random words work well.`,
  TOO_LONG: `Use at most ${PASSWORD_MAX} characters.`,
  COMMON: "That password is too common. Pick something less guessable.",
  CONTEXT: "Don't build your password from your name, your email or the app's name.",
};

const APP_WORDS = ["secretsanta", "secret santa", "secret-santa"];

/** Canonical form that is hashed and checked (NIST: normalize Unicode). */
export function normalizePassword(password: string): string {
  return password.normalize("NFKC");
}

/** Returns the first problem with `password`, or null if it is acceptable. */
export function checkPassword(
  password: string,
  context: { email?: string; name?: string } = {},
): PasswordProblem | null {
  const pw = normalizePassword(password);
  const length = [...pw].length;
  if (length < PASSWORD_MIN) return "TOO_SHORT";
  if (length > PASSWORD_MAX) return "TOO_LONG";

  const lower = pw.toLowerCase();
  if (COMMON_PASSWORDS.has(lower) || /^(.)\1+$/u.test(lower)) return "COMMON";

  const words = [...APP_WORDS];
  if (context.email) {
    const email = context.email.toLowerCase();
    words.push(email, email.split("@")[0] ?? "");
  }
  if (context.name) words.push(...context.name.toLowerCase().split(/\s+/));
  if (words.some((w) => w.length >= 4 && lower.includes(w))) return "CONTEXT";

  return null;
}
