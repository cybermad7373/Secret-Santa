import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "@/server/db/client";

/**
 * Magic-link browser binding (SPEC §2, REVIEW A1).
 * When a link is requested we set a random nonce cookie in that browser and
 * store its hash. The callback is accepted only if the same browser presents
 * the cookie, so a forwarded email link is useless elsewhere.
 */

export const NONCE_COOKIE = "ml_nonce";
export const MAGIC_LINK_TTL_SECONDS = 10 * 60;

function hash(nonce: string): string {
  return createHash("sha256").update(nonce).digest("hex");
}

/** Creates a binding for `identifier` (already normalized). Returns the cookie value. */
export async function createBinding(identifier: string): Promise<string> {
  const nonce = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + MAGIC_LINK_TTL_SECONDS * 1000);
  await prisma.magicLinkBinding.upsert({
    where: { identifier },
    create: { identifier, nonceHash: hash(nonce), expires },
    update: { nonceHash: hash(nonce), expires },
  });
  return nonce;
}

/** True if `nonce` matches the live binding for `identifier`. Consumes it on success. */
export async function consumeBinding(identifier: string, nonce: string | undefined): Promise<boolean> {
  if (!nonce) return false;
  const row = await prisma.magicLinkBinding.findUnique({ where: { identifier } });
  if (!row || row.expires.getTime() < Date.now()) return false;
  const a = Buffer.from(row.nonceHash, "hex");
  const b = Buffer.from(hash(nonce), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  await prisma.magicLinkBinding.delete({ where: { identifier } });
  return true;
}
