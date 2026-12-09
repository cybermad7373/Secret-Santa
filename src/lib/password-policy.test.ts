import { describe, expect, it } from "vitest";
import { checkPassword, PASSWORD_MAX, PASSWORD_MIN } from "./password-policy";

describe("checkPassword", () => {
  const ctx = { email: "priya.sharma@example.com", name: "Priya Sharma" };

  it("accepts a long, uncommon passphrase", () => {
    expect(checkPassword("tinsel-otter-marmalade", ctx)).toBeNull();
  });

  it("rejects passwords shorter than the minimum", () => {
    expect(checkPassword("tinsel-otter-marmalade".slice(0, PASSWORD_MIN - 1), ctx)).toBe("TOO_SHORT");
    expect(checkPassword("tinsel-otter-marmalade".slice(0, PASSWORD_MIN), ctx)).toBeNull();
  });

  it("counts characters, not UTF-16 code units", () => {
    // 11 emoji are 22 code units but only 11 characters.
    expect(checkPassword("🎁🎄🦌⛄🎅🔔🍪🥛🧦🕯🌟", ctx)).toBe("TOO_SHORT");
  });

  it("rejects passwords longer than the maximum", () => {
    expect(checkPassword("x".repeat(PASSWORD_MAX) + "yz", ctx)).toBe("TOO_LONG");
  });

  it.each(["password1234", "PASSWORD1234", "123456789012", "qwertyuiop123", "christmas2026"])(
    "rejects common password %s",
    (pw) => {
      expect(checkPassword(pw, ctx)).toBe("COMMON");
    },
  );

  it("rejects one character repeated", () => {
    expect(checkPassword("zzzzzzzzzzzzzz", ctx)).toBe("COMMON");
  });

  it("rejects passwords built on the email address", () => {
    expect(checkPassword("priya.sharma-2026!", ctx)).toBe("CONTEXT");
  });

  it("rejects passwords built on the name", () => {
    expect(checkPassword("SHARMA-family-gifts", ctx)).toBe("CONTEXT");
  });

  it("rejects passwords built on the app name", () => {
    expect(checkPassword("my-secretsanta-pass", ctx)).toBe("CONTEXT");
  });

  it("ignores very short name parts", () => {
    expect(checkPassword("bo-tinsel-otter-marmalade", { email: "x@y.com", name: "Bo Li" })).toBeNull();
  });
});
