import "server-only";
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { normalizePassword } from "@/lib/password-policy";

/**
 * Password hashing with scrypt (built into Node, no native dependency).
 * Parameters follow OWASP's scrypt guidance: N=2^15, r=8, p=3 has the same
 * cost as N=2^17, r=8, p=1 but needs 32 MiB instead of 128 MiB per hash,
 * which suits serverless functions.
 *
 * Stored format: scrypt$<log2 N>$<r>$<p>$<salt b64url>$<key b64url>
 */

export type ScryptParams = { logN: number; r: number; p: number };

const CURRENT: ScryptParams = { logN: 15, r: 8, p: 3 };
const KEY_LENGTH = 32;
const SALT_LENGTH = 16;
const MAX_MEMORY = 64 * 1024 * 1024;

function derive(password: string, salt: Buffer, params: ScryptParams): Promise<Buffer> {
  const options: ScryptOptions = { N: 2 ** params.logN, r: params.r, p: params.p, maxmem: MAX_MEMORY };
  return new Promise((resolve, reject) =>
    scrypt(normalizePassword(password), salt, KEY_LENGTH, options, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}

/** Hashes a password. `params` exists for tests; production uses the current parameters. */
export async function hashPassword(password: string, params: ScryptParams = CURRENT): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await derive(password, salt, params);
  return [
    "scrypt",
    params.logN,
    params.r,
    params.p,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join("$");
}

function parse(stored: string): { params: ScryptParams; salt: Buffer; key: Buffer } | null {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const [logN, r, p] = parts.slice(1, 4).map(Number);
  // Bounds stop a corrupted row from asking for absurd memory or time.
  if (!Number.isInteger(logN) || logN < 10 || logN > 20) return null;
  if (!Number.isInteger(r) || r < 1 || r > 32 || !Number.isInteger(p) || p < 1 || p > 16) return null;
  const salt = Buffer.from(parts[4], "base64url");
  const key = Buffer.from(parts[5], "base64url");
  if (salt.length < SALT_LENGTH || key.length !== KEY_LENGTH) return null;
  return { params: { logN, r, p }, salt, key };
}

/** Constant-time check. `needsRehash` is true when the hash used older, weaker parameters. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<{ ok: boolean; needsRehash: boolean }> {
  const parsed = parse(stored);
  if (!parsed) return { ok: false, needsRehash: false };
  let key: Buffer;
  try {
    key = await derive(password, parsed.salt, parsed.params);
  } catch {
    return { ok: false, needsRehash: false };
  }
  const ok = timingSafeEqual(key, parsed.key);
  const { logN, r, p } = parsed.params;
  const needsRehash = ok && (logN !== CURRENT.logN || r !== CURRENT.r || p !== CURRENT.p);
  return { ok, needsRehash };
}

let dummy: Promise<string> | undefined;

/**
 * Spends the same time as a real check, then fails. Used when the email has
 * no password so response time does not reveal which accounts exist.
 */
export async function verifyAgainstDummy(password: string): Promise<false> {
  dummy ??= hashPassword(randomBytes(16).toString("hex"));
  await verifyPassword(password, await dummy);
  return false;
}
