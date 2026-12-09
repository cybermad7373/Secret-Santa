import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  formatRoomCode,
  generateRoomCode,
  normalizeRoomCode,
} from "./room-code";

describe("room code alphabet", () => {
  it("has no ambiguous characters", () => {
    for (const c of ["0", "O", "1", "I", "L"]) expect(ROOM_CODE_ALPHABET).not.toContain(c);
  });

  it("has no duplicates", () => {
    expect(new Set(ROOM_CODE_ALPHABET).size).toBe(ROOM_CODE_ALPHABET.length);
  });
});

describe("generateRoomCode", () => {
  it("produces 8 characters from the alphabet for any random bytes", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 255 }), { minLength: 64, maxLength: 64 }), (bytes) => {
        let i = 0;
        const code = generateRoomCode((n) => {
          const out = new Uint8Array(n);
          for (let k = 0; k < n; k++) out[k] = bytes[i++ % bytes.length];
          return out;
        });
        expect(code).toHaveLength(ROOM_CODE_LENGTH);
        for (const c of code) expect(ROOM_CODE_ALPHABET).toContain(c);
      }),
    );
  });

  it("rejects bytes that would bias the distribution", () => {
    // 248 is the first byte >= 31 * 8; it must be skipped, not mapped.
    const feed = [248, 255, 0, 1, 2, 3, 4, 5, 6, 7];
    let i = 0;
    const code = generateRoomCode((n) => Uint8Array.from({ length: n }, () => feed[i++ % feed.length]));
    expect(code).toBe(
      [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ROOM_CODE_ALPHABET[k % ROOM_CODE_ALPHABET.length]).join(""),
    );
  });
});

describe("normalizeRoomCode", () => {
  it("accepts lower case, spaces and dashes", () => {
    expect(normalizeRoomCode(" abcd-efgh ")).toBe("ABCDEFGH");
    expect(normalizeRoomCode("ab cd ef gh")).toBe("ABCDEFGH");
  });

  it("rejects wrong length or ambiguous characters", () => {
    expect(normalizeRoomCode("ABCDEFG")).toBeNull();
    expect(normalizeRoomCode("ABCDEFGHJ")).toBeNull();
    expect(normalizeRoomCode("ABCDEFG0")).toBeNull();
    expect(normalizeRoomCode("ABCDEFGL")).toBeNull();
  });

  it("round-trips generated codes through the display format", () => {
    const code = generateRoomCode((n) => Uint8Array.from({ length: n }, (_, k) => k * 7));
    expect(normalizeRoomCode(formatRoomCode(code))).toBe(code);
  });
});

describe("formatRoomCode", () => {
  it("splits into two groups of four", () => {
    expect(formatRoomCode("ABCDEFGH")).toBe("ABCD-EFGH");
  });
});
