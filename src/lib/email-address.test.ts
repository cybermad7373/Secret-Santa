import { describe, expect, it } from "vitest";
import { normalizeEmail } from "./email-address";

describe("normalizeEmail", () => {
  it("lowercases and trims", () => {
    expect(normalizeEmail("  Priya@Example.COM ")).toBe("priya@example.com");
  });

  it("folds full-width @ before validating", () => {
    expect(normalizeEmail("a＠b.com")).toBe("a@b.com");
  });

  it.each(["no-at", "a@b@c", "a@", "@b", "a,b@c.com", "a@b.com,c@d.com", "a b@c.com"])(
    "rejects %s",
    (bad) => {
      expect(() => normalizeEmail(bad)).toThrow();
    },
  );
});
