import "server-only";
import type { AuthTokenPurpose } from "@/generated/prisma/client";
import { checkPassword, type PasswordProblem } from "@/lib/password-policy";
import { prisma } from "@/server/db/client";
import {
  sendAlreadyRegisteredEmail,
  sendNoPasswordEmail,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendSignupConfirmEmail,
} from "@/server/email/account-emails";
import { consumeToken, findToken, issueToken } from "./auth-tokens";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "./password-hash";

/**
 * Email + password accounts (SPEC §2). Inputs are already parsed and
 * normalized by the Zod schemas in src/lib/auth-forms.ts.
 *
 * Account enumeration: request functions behave the same whether or not the
 * email has an account. They return the email to send as a job, which the
 * caller runs after the response (`after()`), so response time does not
 * depend on which email, if any, goes out.
 */

export type EmailJob = () => Promise<void>;
const NO_EMAIL: EmailJob = async () => {};

/**
 * Starts a sign-up. No user row is created yet: the name and password hash
 * wait in the token row until the link is confirmed in the same browser. This
 * blocks account pre-hijacking (someone setting a password on an email they
 * do not own before its owner signs up with Google).
 */
export async function requestSignup(
  input: { name: string; email: string; password: string },
  nonce: string,
  origin: string,
  next = "/",
): Promise<EmailJob> {
  // Hash first, on every path, so timing does not show whether the account exists.
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { deletedAt: true, passwordCredential: { select: { userId: true } } },
  });
  if (user?.deletedAt) return NO_EMAIL;
  if (user?.passwordCredential) return () => sendAlreadyRegisteredEmail(input.email, `${origin}/login`);

  const token = await issueToken({
    purpose: "SIGNUP",
    email: input.email,
    nonce,
    name: input.name,
    passwordHash,
  });
  const back = next === "/" ? "" : `&next=${encodeURIComponent(next)}`;
  return () => sendSignupConfirmEmail(input.email, `${origin}/login/verify?token=${token}${back}`);
}

/**
 * Confirms a sign-up link. Creates the user (email verified), or adds the
 * password to an existing user who signed in another way before. The link
 * proves control of the inbox; the nonce proves it is the same browser.
 */
export async function confirmSignup(token: string, nonce: string | undefined): Promise<string | null> {
  const row = await consumeToken("SIGNUP", token, nonce);
  if (!row?.passwordHash) return null;
  const hash = row.passwordHash;

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({
        where: { email: row.email },
        select: { id: true, name: true, emailVerified: true, deletedAt: true, passwordCredential: true },
      });
      if (existing?.deletedAt || existing?.passwordCredential) return null;

      const user = existing
        ? await tx.user.update({
            where: { id: existing.id },
            data: { emailVerified: existing.emailVerified ?? new Date(), name: existing.name ?? row.name },
            select: { id: true },
          })
        : await tx.user.create({
            data: { email: row.email, name: row.name, emailVerified: new Date() },
            select: { id: true },
          });
      await tx.passwordCredential.create({ data: { userId: user.id, hash } });
      return user.id;
    });
  } catch (err) {
    // A parallel confirmation for the same email won the unique constraint.
    if ((err as { code?: unknown }).code === "P2002") return null;
    throw err;
  }
}

/** Returns the user id if the email and password match an active, verified account. */
export async function passwordSignIn(email: string, password: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      deletedAt: true,
      emailVerified: true,
      passwordCredential: { select: { hash: true } },
    },
  });
  const stored = user?.passwordCredential?.hash;
  if (!user || !stored || user.deletedAt || !user.emailVerified) {
    await verifyAgainstDummy(password);
    return null;
  }

  const { ok, needsRehash } = await verifyPassword(password, stored);
  if (!ok) return null;
  if (needsRehash) {
    await prisma.passwordCredential.update({
      where: { userId: user.id },
      data: { hash: await hashPassword(password) },
    });
  }
  return user.id;
}

/** Starts a password reset. Only accounts that have a password get a link. */
export async function requestPasswordReset(email: string, nonce: string, origin: string): Promise<EmailJob> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { deletedAt: true, passwordCredential: { select: { userId: true } } },
  });
  if (!user || user.deletedAt) return NO_EMAIL;
  if (!user.passwordCredential) return () => sendNoPasswordEmail(email, `${origin}/login`);

  const token = await issueToken({ purpose: "PASSWORD_RESET", email, nonce });
  return () => sendPasswordResetEmail(email, `${origin}/login/reset?token=${token}`);
}

/** True if the link is live and was requested in this browser. Does not use it up. */
export async function linkIsValid(
  purpose: AuthTokenPurpose,
  token: string,
  nonce: string | undefined,
): Promise<boolean> {
  return (await findToken(purpose, token, nonce)) !== null;
}

export type ResetResult =
  | { ok: true; userId: string; email: EmailJob }
  | { ok: false; reason: "INVALID" }
  | { ok: false; reason: "WEAK"; problem: PasswordProblem };

/**
 * Sets a new password from a reset link and signs the account out everywhere.
 * The policy is checked before the link is used, so a rejected password does
 * not burn the link.
 */
export async function completePasswordReset(
  token: string,
  nonce: string | undefined,
  password: string,
  origin: string,
): Promise<ResetResult> {
  const pending = await findToken("PASSWORD_RESET", token, nonce);
  if (!pending) return { ok: false, reason: "INVALID" };

  const problem = checkPassword(password, { email: pending.email });
  if (problem) return { ok: false, reason: "WEAK", problem };
  const hash = await hashPassword(password);

  const row = await consumeToken("PASSWORD_RESET", token, nonce);
  if (!row) return { ok: false, reason: "INVALID" };

  const userId = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { email: row.email },
      select: { id: true, deletedAt: true },
    });
    if (!user || user.deletedAt) return null;
    await tx.passwordCredential.upsert({
      where: { userId: user.id },
      create: { userId: user.id, hash },
      update: { hash },
    });
    // Revoke every existing session, including any an attacker may hold.
    await tx.session.deleteMany({ where: { userId: user.id } });
    await tx.authToken.deleteMany({ where: { email: row.email, purpose: "PASSWORD_RESET" } });
    return user.id;
  });
  if (!userId) return { ok: false, reason: "INVALID" };

  return { ok: true, userId, email: () => sendPasswordChangedEmail(row.email, `${origin}/login`) };
}
