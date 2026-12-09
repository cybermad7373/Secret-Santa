import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { AuthToken, AuthTokenPurpose } from "@/generated/prisma/client";
import { prisma } from "@/server/db/client";

/**
 * Single-use, browser-bound links for sign-up confirmation and password
 * reset. Same model as magic links (SPEC §2, REVIEW A1): the email carries a
 * random token; the requesting browser gets a random nonce cookie; both are
 * stored only as SHA-256 hashes. Redeeming needs both, so a forwarded or
 * intercepted link is useless on another device.
 */

export const TOKEN_TTL_SECONDS: Record<AuthTokenPurpose, number> = {
  SIGNUP: 30 * 60,
  PASSWORD_RESET: 15 * 60,
};

export const NONCE_COOKIES: Record<AuthTokenPurpose, string> = {
  SIGNUP: "su_nonce",
  PASSWORD_RESET: "pr_nonce",
};

/** Cookie path: the confirm and reset pages and their actions all live under /login. */
export const NONCE_COOKIE_PATH = "/login";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Stores a new token for `email` and returns the raw token for the email link.
 * Earlier tokens of the same purpose for that email stop working.
 */
export async function issueToken(input: {
  purpose: AuthTokenPurpose;
  email: string;
  nonce: string;
  name?: string;
  passwordHash?: string;
}): Promise<string> {
  const token = randomToken();
  const now = Date.now();
  await prisma.$transaction([
    prisma.authToken.deleteMany({
      where: { OR: [{ email: input.email, purpose: input.purpose }, { expires: { lt: new Date(now) } }] },
    }),
    prisma.authToken.create({
      data: {
        tokenHash: sha256(token),
        purpose: input.purpose,
        email: input.email,
        name: input.name,
        passwordHash: input.passwordHash,
        nonceHash: sha256(input.nonce),
        expires: new Date(now + TOKEN_TTL_SECONDS[input.purpose] * 1000),
      },
    }),
  ]);
  return token;
}

/** Looks a token up without using it. Null unless purpose, expiry and browser nonce all match. */
export async function findToken(
  purpose: AuthTokenPurpose,
  token: string,
  nonce: string | undefined,
): Promise<AuthToken | null> {
  if (!nonce) return null;
  const row = await prisma.authToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!row || row.purpose !== purpose || row.expires.getTime() <= Date.now()) return null;
  if (!sameHash(row.nonceHash, sha256(nonce))) return null;
  return row;
}

/**
 * Uses a token: returns its row and deletes it. If two requests race, only
 * the one whose delete removed the row gets it.
 */
export async function consumeToken(
  purpose: AuthTokenPurpose,
  token: string,
  nonce: string | undefined,
): Promise<AuthToken | null> {
  const row = await findToken(purpose, token, nonce);
  if (!row) return null;
  const { count } = await prisma.authToken.deleteMany({ where: { tokenHash: row.tokenHash } });
  return count === 1 ? row : null;
}
