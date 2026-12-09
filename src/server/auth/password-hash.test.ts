import { describe, expect, it } from "vitest";
import { hashPassword, verifyAgainstDummy, verifyPassword } from "./password-hash";

describe("password hashing", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const stored = await hashPassword("tinsel-otter-marmalade");
    expect(stored.startsWith("scrypt$")).toBe(true);
    expect(stored).not.toContain("tinsel");
    expect((await verifyPassword("tinsel-otter-marmalade", stored)).ok).toBe(true);
    expect((await verifyPassword("tinsel-otter-marmaladE", stored)).ok).toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword("same-password-twice")).not.toBe(await hashPassword("same-password-twice"));
  });

  it("treats NFKC-equivalent input as the same password", async () => {
    const stored = await hashPassword("ｇｉｆｔ-wrapping-paper");
    expect((await verifyPassword("gift-wrapping-paper", stored)).ok).toBe(true);
  });

  it("flags hashes made with weaker parameters for rehash", async () => {
    const weak = await hashPassword("tinsel-otter-marmalade", { logN: 12, r: 8, p: 1 });
    expect(await verifyPassword("tinsel-otter-marmalade", weak)).toEqual({ ok: true, needsRehash: true });

    const current = await hashPassword("tinsel-otter-marmalade");
    expect(await verifyPassword("tinsel-otter-marmalade", current)).toEqual({ ok: true, needsRehash: false });
  });

  it.each(["", "plain", "scrypt$15$8$3$bad", "bcrypt$x$y", "scrypt$99$8$3$AAAA$AAAA"])(
    "rejects malformed stored value %j without throwing",
    async (stored) => {
      expect((await verifyPassword("anything", stored)).ok).toBe(false);
    },
  );

  it("dummy verification always fails", async () => {
    expect(await verifyAgainstDummy("tinsel-otter-marmalade")).toBe(false);
  });
});
