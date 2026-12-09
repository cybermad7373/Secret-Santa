import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/server/db/client";
import { log } from "@/server/log";

/**
 * Fixed-window rate limits stored in Postgres, so they hold across
 * serverless instances (SPEC §9.2). Subjects (emails, IPs) are hashed before
 * they become keys.
 */

export type Limit = { scope: string; max: number; windowSeconds: number };

export const LIMITS = {
  magicLinkPerEmail: { scope: "magic-link:email", max: 5, windowSeconds: 15 * 60 },
  magicLinkPerIp: { scope: "magic-link:ip", max: 20, windowSeconds: 60 * 60 },
  passwordSignInPerEmail: { scope: "pw-signin:email", max: 10, windowSeconds: 15 * 60 },
  passwordSignInPerIp: { scope: "pw-signin:ip", max: 30, windowSeconds: 15 * 60 },
  signUpPerEmail: { scope: "signup:email", max: 5, windowSeconds: 15 * 60 },
  signUpPerIp: { scope: "signup:ip", max: 10, windowSeconds: 60 * 60 },
  resetPerEmail: { scope: "reset:email", max: 5, windowSeconds: 15 * 60 },
  resetPerIp: { scope: "reset:ip", max: 10, windowSeconds: 60 * 60 },
  linkRedeemPerIp: { scope: "link-redeem:ip", max: 20, windowSeconds: 15 * 60 },
  joinByCodePerUser: { scope: "join-code:user", max: 20, windowSeconds: 60 * 60 },
  joinByCodePerIp: { scope: "join-code:ip", max: 60, windowSeconds: 60 * 60 },
} as const satisfies Record<string, Limit>;

export function rateLimitKey(scope: string, subject: string): string {
  return `${scope}:${createHash("sha256").update(subject).digest("hex").slice(0, 40)}`;
}

/** Counts one hit. Returns false once the subject is over the limit for the current window. */
export async function hit(limit: Limit, subject: string): Promise<boolean> {
  const key = rateLimitKey(limit.scope, subject);
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO rate_limits (key, count, reset_at)
    VALUES (${key}, 1, now() + ${limit.windowSeconds}::int * interval '1 second')
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.count + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at <= now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
    RETURNING count`;
  const count = Number(rows[0]?.count ?? 0);
  if (count === limit.max + 1) log.warn({ scope: limit.scope }, "rate limit reached");

  // Occasional sweep of long-expired windows.
  if (Math.random() < 0.01) {
    await prisma.rateLimit.deleteMany({
      where: { resetAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } },
    });
  }
  return count <= limit.max;
}

/** Hits every limit (so all counters advance) and returns true only if all allow the request. */
export async function hitAll(checks: [Limit, string][]): Promise<boolean> {
  const results = await Promise.all(checks.map(([limit, subject]) => hit(limit, subject)));
  return results.every(Boolean);
}

/**
 * Client IP for rate limiting. On Vercel the platform sets x-forwarded-for,
 * so the first entry is the client. Elsewhere it is best effort.
 */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
