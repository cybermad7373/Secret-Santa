/**
 * Room codes (SPEC §2): 8 characters from an alphabet without 0/O/1/I/L,
 * so a code read aloud or copied from a poster is hard to get wrong.
 */

export const ROOM_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const ROOM_CODE_LENGTH = 8;

/** Largest multiple of the alphabet size that fits in a byte; bytes at or above it are rejected. */
const UNBIASED_LIMIT = Math.floor(256 / ROOM_CODE_ALPHABET.length) * ROOM_CODE_ALPHABET.length;

/**
 * Generates a code from a source of random bytes (a CSPRNG in production).
 * Rejection sampling keeps every character equally likely.
 */
export function generateRoomCode(randomBytes: (n: number) => Uint8Array): string {
  let code = "";
  while (code.length < ROOM_CODE_LENGTH) {
    for (const b of randomBytes(ROOM_CODE_LENGTH * 2)) {
      if (b >= UNBIASED_LIMIT) continue;
      code += ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length];
      if (code.length === ROOM_CODE_LENGTH) break;
    }
  }
  return code;
}

/** Canonical form of user-typed input, or null if it cannot be a room code. */
export function normalizeRoomCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== ROOM_CODE_LENGTH) return null;
  for (const c of code) if (!ROOM_CODE_ALPHABET.includes(c)) return null;
  return code;
}

/** "ABCDEFGH" → "ABCD-EFGH" for display. */
export function formatRoomCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}
