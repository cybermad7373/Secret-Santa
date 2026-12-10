"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { AuthTokenPurpose } from "@/generated/prisma/client";
import { fieldErrors, forgotForm, resetForm, signInForm, signUpForm, verifyForm } from "@/lib/auth-forms";
import { PASSWORD_MESSAGES } from "@/lib/password-policy";
import { safeNext } from "@/lib/safe-next";
import { NONCE_COOKIE_PATH, NONCE_COOKIES, randomToken, TOKEN_TTL_SECONDS } from "@/server/auth/auth-tokens";
import {
  completePasswordReset,
  confirmSignup,
  type EmailJob,
  passwordSignIn,
  requestPasswordReset,
  requestSignup,
} from "@/server/auth/password-accounts";
import { appOrigin, startSession } from "@/server/auth/session";
import { log } from "@/server/log";
import { clientIp, hitAll, LIMITS } from "@/server/rate-limit";

/**
 * Server actions for email + password accounts. Every submission is parsed
 * with Zod here; the form's HTML validation is only a convenience. Returned
 * state never echoes a password back to the browser.
 */

export type FormState = {
  error?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
};

const TOO_MANY = "Too many attempts. Wait 15 minutes, then try again.";
const BAD_LOGIN = "Email or password is incorrect.";

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

async function setNonce(purpose: AuthTokenPurpose, nonce: string): Promise<void> {
  (await cookies()).set(NONCE_COOKIES[purpose], nonce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: NONCE_COOKIE_PATH,
    maxAge: TOKEN_TTL_SECONDS[purpose],
  });
}

async function takeNonce(purpose: AuthTokenPurpose): Promise<string | undefined> {
  const jar = await cookies();
  const nonce = jar.get(NONCE_COOKIES[purpose])?.value;
  jar.delete({ name: NONCE_COOKIES[purpose], path: NONCE_COOKIE_PATH });
  return nonce;
}

/** Sends after the response, so timing does not reveal whether an account exists. */
function sendLater(flow: string, job: EmailJob): void {
  after(async () => {
    try {
      await job();
    } catch {
      log.error({ flow }, "account email failed");
    }
  });
}

export async function signInWithPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const next = safeNext(formData.get("next"));
  const values = { email: text(formData, "email").slice(0, 320) };
  const parsed = signInForm.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };
  const { email, password } = parsed.data;

  const allowed = await hitAll([
    [LIMITS.passwordSignInPerEmail, email],
    [LIMITS.passwordSignInPerIp, await clientIp()],
  ]);
  if (!allowed) return { error: TOO_MANY, values };

  const userId = await passwordSignIn(email, password);
  if (!userId) return { error: BAD_LOGIN, values };

  await startSession(userId);
  redirect(next);
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const next = safeNext(formData.get("next"));
  const values = { name: text(formData, "name").slice(0, 60), email: text(formData, "email").slice(0, 320) };
  const parsed = signUpForm.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };

  const allowed = await hitAll([
    [LIMITS.signUpPerEmail, parsed.data.email],
    [LIMITS.signUpPerIp, await clientIp()],
  ]);
  if (!allowed) return { error: TOO_MANY, values };

  const nonce = randomToken();
  const job = await requestSignup(parsed.data, nonce, await appOrigin(), next);
  await setNonce("SIGNUP", nonce);
  sendLater("signup", job);
  redirect("/login/check-email?kind=signup");
}

export async function confirmSignupAction(formData: FormData): Promise<void> {
  const next = safeNext(formData.get("next"));
  const parsed = verifyForm.safeParse({ token: formData.get("token") });
  if (!parsed.success) redirect("/login?error=LinkInvalid");
  if (!(await hitAll([[LIMITS.linkRedeemPerIp, await clientIp()]]))) redirect("/login?error=RateLimited");

  const userId = await confirmSignup(parsed.data.token, await takeNonce("SIGNUP"));
  if (!userId) redirect("/login?error=LinkInvalid");

  await startSession(userId);
  redirect(next);
}

export async function forgotPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: text(formData, "email").slice(0, 320) };
  const parsed = forgotForm.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };

  const allowed = await hitAll([
    [LIMITS.resetPerEmail, parsed.data.email],
    [LIMITS.resetPerIp, await clientIp()],
  ]);
  if (!allowed) return { error: TOO_MANY, values };

  const nonce = randomToken();
  const job = await requestPasswordReset(parsed.data.email, nonce, await appOrigin());
  await setNonce("PASSWORD_RESET", nonce);
  sendLater("reset", job);
  redirect("/login/check-email?kind=reset");
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetForm.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    if (fields.token) redirect("/login?error=LinkInvalid");
    return { fields };
  }
  if (!(await hitAll([[LIMITS.linkRedeemPerIp, await clientIp()]]))) return { error: TOO_MANY };

  const jar = await cookies();
  const nonce = jar.get(NONCE_COOKIES.PASSWORD_RESET)?.value;
  const result = await completePasswordReset(
    parsed.data.token,
    nonce,
    parsed.data.password,
    await appOrigin(),
  );
  if (!result.ok && result.reason === "WEAK")
    return { fields: { password: PASSWORD_MESSAGES[result.problem] } };

  jar.delete({ name: NONCE_COOKIES.PASSWORD_RESET, path: NONCE_COOKIE_PATH });
  if (!result.ok) redirect("/login?error=LinkInvalid");

  await startSession(result.userId);
  sendLater("password-changed", result.email);
  redirect("/");
}
