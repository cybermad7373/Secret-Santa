import "server-only";
import { hkdfSync } from "node:crypto";
import { env } from "@/server/env";
import { CryptoError, parseKey } from "./room-crypto";

let cached: Buffer | undefined;

/**
 * The key that wraps every room key. Production must set MASTER_KEY_V1.
 * Development without it derives a stable key from AUTH_SECRET so the draw
 * works locally; that key is only as secret as AUTH_SECRET.
 */
export function masterKey(): Buffer {
  if (cached) return cached;
  const e = env();
  if (e.MASTER_KEY_V1) {
    cached = parseKey(e.MASTER_KEY_V1);
  } else if (e.NODE_ENV !== "production") {
    cached = Buffer.from(hkdfSync("sha256", e.AUTH_SECRET, "secret-santa", "dev-master-key-v1", 32));
  } else {
    throw new CryptoError("MASTER_KEY_V1 is not set");
  }
  return cached;
}
