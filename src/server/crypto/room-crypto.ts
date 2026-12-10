import "server-only";
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

/**
 * Encryption at rest (ARCHITECTURE §5).
 *
 *   master key ──wraps──► room key (one random AES-256 key per room)
 *   room key   ──AES-256-GCM──► assignment receiver, card
 *   room key   ──HMAC-SHA256──► blind index of the receiver ("who gives to me")
 *
 * Ciphertext layout: [version 1 byte][iv 12][tag 16][ciphertext]. The
 * associated data names the row and column, so a ciphertext copied into
 * another row or room fails to decrypt.
 *
 * Only src/server/db may call `open` (CLAUDE.md).
 */

const VERSION = 1;
const IV_LEN = 12;
const TAG_LEN = 16;
const KEY_LEN = 32;

export class CryptoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CryptoError";
  }
}

function seal(key: Buffer, plaintext: Buffer, aad: string): Buffer {
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), ct]);
}

function unseal(key: Buffer, sealed: Uint8Array, aad: string): Buffer {
  const buf = Buffer.from(sealed);
  if (buf.length < 1 + IV_LEN + TAG_LEN || buf[0] !== VERSION) throw new CryptoError("Bad ciphertext");
  const iv = buf.subarray(1, 1 + IV_LEN);
  const tag = buf.subarray(1 + IV_LEN, 1 + IV_LEN + TAG_LEN);
  const ct = buf.subarray(1 + IV_LEN + TAG_LEN);
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(Buffer.from(aad, "utf8"));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]);
  } catch {
    throw new CryptoError("Ciphertext failed authentication");
  }
}

/** A fresh room key, returned wrapped under the master key for storage. */
export function newWrappedRoomKey(masterKey: Buffer, roomId: string): Buffer {
  return seal(masterKey, randomBytes(KEY_LEN), `room-key|${roomId}`);
}

export function unwrapRoomKey(masterKey: Buffer, wrapped: Uint8Array, roomId: string): Buffer {
  const key = unseal(masterKey, wrapped, `room-key|${roomId}`);
  if (key.length !== KEY_LEN) throw new CryptoError("Bad room key");
  return key;
}

export type FieldRef = { roomId: string; table: string; column: string; rowId: string };

const aadFor = (f: FieldRef) => `${f.roomId}|${f.table}|${f.column}|${f.rowId}`;

export function encryptField(roomKey: Buffer, ref: FieldRef, plaintext: string): Buffer {
  return seal(roomKey, Buffer.from(plaintext, "utf8"), aadFor(ref));
}

export function decryptField(roomKey: Buffer, ref: FieldRef, sealed: Uint8Array): string {
  return unseal(roomKey, sealed, aadFor(ref)).toString("utf8");
}

/** Deterministic lookup key for "which assignment has this receiver", without decrypting all rows. */
export function blindIndex(roomKey: Buffer, value: string): Buffer {
  return createHmac("sha256", roomKey).update(`bidx|${value}`, "utf8").digest();
}

/** Parses a base64 32-byte key. */
export function parseKey(base64: string): Buffer {
  const key = Buffer.from(base64, "base64");
  if (key.length !== KEY_LEN) throw new CryptoError("Key must be 32 bytes, base64-encoded");
  return key;
}
