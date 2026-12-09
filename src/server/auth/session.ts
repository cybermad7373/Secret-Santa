import "server-only";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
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
 * Origin for links in emails. AUTH_URL when set; otherwise the request's own
 * host, which on Vercel is the deployment's domain (same trust as Auth.js's
 * `trustHost`).
 */
export async function appOrigin(): Promise<string> {
  const configured = env().AUTH_URL;
  if (configured) return new URL(configured).origin;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (env().NODE_ENV === "production" ? "https" : "http");
  return `${proto}://${host}`;
}
