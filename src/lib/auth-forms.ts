import { z } from "zod";
import { normalizeEmail } from "./email-address";
import { checkPassword, PASSWORD_MESSAGES } from "./password-policy";

/**
 * Zod schemas for the sign-in, sign-up and password-reset forms.
 * Server actions parse every submission with these; the browser's own
 * validation is only a convenience.
 */

/** Raw cap before hashing so a huge body cannot make scrypt expensive. */
const PASSWORD_INPUT_MAX = 1024;

export const emailField = z
  .string({ error: "Enter your email address." })
  .max(320, "That email address is too long.")
  .transform((value, ctx) => {
    try {
      const email = normalizeEmail(value);
      if (!z.email().safeParse(email).success) throw new Error("invalid");
      return email;
    } catch {
      ctx.addIssue({ code: "custom", message: "That email address doesn't look right." });
      return z.NEVER;
    }
  });

export const nameField = z
  .string({ error: "Enter your name." })
  .transform((v) => v.normalize("NFKC").trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(1, "Enter your name.")
      .max(60, "Use at most 60 characters.")
      // No control or invisible formatting characters (zero-width, bidi overrides).
      .regex(/^[^\p{Cc}\p{Cf}]+$/u, "Your name contains characters we can't use."),
  );

const passwordInput = z
  .string({ error: "Enter a password." })
  .min(1, "Enter a password.")
  .max(PASSWORD_INPUT_MAX, "That password is too long.");

/** Single-use link token: 32 random bytes, base64url without padding. */
export const tokenField = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

export const signInForm = z.object({ email: emailField, password: passwordInput });

export const signUpForm = z
  .object({
    name: nameField,
    email: emailField,
    password: passwordInput,
    confirmPassword: z.string({ error: "Repeat your password." }),
  })
  .superRefine((v, ctx) => {
    const problem = checkPassword(v.password, { email: v.email, name: v.name });
    if (problem) ctx.addIssue({ code: "custom", path: ["password"], message: PASSWORD_MESSAGES[problem] });
    else if (v.password !== v.confirmPassword)
      ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "The passwords don't match." });
  });

export const forgotForm = z.object({ email: emailField });

export const verifyForm = z.object({ token: tokenField });

/** Policy is checked after the token is looked up, because it needs the account's email. */
export const resetForm = z
  .object({
    token: tokenField,
    password: passwordInput,
    confirmPassword: z.string({ error: "Repeat your password." }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "The passwords don't match.",
  });

/** First message per field, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
