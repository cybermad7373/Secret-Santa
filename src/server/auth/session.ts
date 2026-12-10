import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/server/db/client";
import { env } from "@/server/env";

/**
 * Database sessions for password sign-in. Auth.js's Credentials provider
 * only works with JWT sessions, so after checking a password we create the
 * same kind of `sessions` row the Prisma adapter creates and set Auth.js's
 * session cookie. `auth()` and sign-out then treat it like any other session.
 */

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
export const SESSION_UPDATE_AGE_SECONDS = 24 * 60 * 60;

/** Whether auth cookies are `Secure` (and `__Secure-` prefixed). Passed to Auth.js too, so both agree. */
export function secureCookies(): boolean {
  const e = env();
  return e.AUTH_URL ? new URL(e.AUTH_URL).protocol === "https:" : e.NODE_ENV === "production";
}

/** Auth.js v5 session cookie name for the current setting. */
export function sessionCookieName(): string {
  return `${secureCookies() ? "__Secure-" : ""}authjs.session-token`;
}

/** Starts a fresh session (new token, so no session fixation) and sets the cookie. */
export async function startSession(userId: string): Promise<void> {
  const sessionToken = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  await prisma.session.create({ data: { sessionToken, userId, expires } });
  (await cookies()).set(sessionCookieName(), sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: secureCookies(),
    expires,
  });
}

/**
 * Origin for links in emails. Never taken from request headers: a spoofed
 * Host or X-Forwarded-Host would otherwise point confirmation and reset links
 * at an attacker's site. Order: AUTH_URL, then the URL the Vercel platform
 * sets for this deployment, then localhost in development. Fails closed in
 * production when none is set.
 */
export async function appOrigin(): Promise<string> {
  const e = env();
  if (e.AUTH_URL) return new URL(e.AUTH_URL).origin;
  const vercelHost = e.VERCEL_ENV === "production" ? e.VERCEL_PROJECT_PRODUCTION_URL : e.VERCEL_URL;
  if (vercelHost) return new URL(`https://${vercelHost}`).origin;
  if (e.NODE_ENV === "production") throw new Error("AUTH_URL must be set to build email links");
  return "http://localhost:3000";
}
