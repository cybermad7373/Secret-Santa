import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  blindIndex,
  decryptField,
  encryptField,
  newWrappedRoomKey,
  parseKey,
  unwrapRoomKey,
} from "./room-crypto";

const master = randomBytes(32);
const roomId = "11111111-1111-1111-1111-111111111111";
const ref = { roomId, table: "assignments", column: "receiver_enc", rowId: "giver-1" };

describe("room crypto", () => {
  it("round-trips a room key and a field", () => {
    const wrapped = newWrappedRoomKey(master, roomId);
    const key = unwrapRoomKey(master, wrapped, roomId);
    const sealed = encryptField(key, ref, "receiver-42");
    expect(sealed.toString("utf8")).not.toContain("receiver-42");
    expect(decryptField(key, ref, sealed)).toBe("receiver-42");
  });

  it("uses a fresh IV each time", () => {
    const key = unwrapRoomKey(master, newWrappedRoomKey(master, roomId), roomId);
    expect(encryptField(key, ref, "x").equals(encryptField(key, ref, "x"))).toBe(false);
  });

  it("refuses a room key moved to another room", () => {
    const wrapped = newWrappedRoomKey(master, roomId);
    expect(() => unwrapRoomKey(master, wrapped, "22222222-2222-2222-2222-222222222222")).toThrow();
  });

  it("refuses a ciphertext moved to another row", () => {
    const key = unwrapRoomKey(master, newWrappedRoomKey(master, roomId), roomId);
    const sealed = encryptField(key, ref, "secret");
    expect(() => decryptField(key, { ...ref, rowId: "giver-2" }, sealed)).toThrow();
  });

  it("refuses a tampered ciphertext and the wrong master key", () => {
    const wrapped = newWrappedRoomKey(master, roomId);
    expect(() => unwrapRoomKey(randomBytes(32), wrapped, roomId)).toThrow();
    const key = unwrapRoomKey(master, wrapped, roomId);
    const sealed = encryptField(key, ref, "secret");
    sealed[sealed.length - 1] ^= 1;
    expect(() => decryptField(key, ref, sealed)).toThrow();
  });

  it("blind index is stable per key and differs across keys", () => {
    const k1 = randomBytes(32);
    const k2 = randomBytes(32);
    expect(blindIndex(k1, "r").equals(blindIndex(k1, "r"))).toBe(true);
    expect(blindIndex(k1, "r").equals(blindIndex(k2, "r"))).toBe(false);
    expect(blindIndex(k1, "r").equals(blindIndex(k1, "s"))).toBe(false);
  });

  it("parses only 32-byte keys", () => {
    expect(parseKey(randomBytes(32).toString("base64"))).toHaveLength(32);
    expect(() => parseKey(randomBytes(16).toString("base64"))).toThrow();
  });
});
