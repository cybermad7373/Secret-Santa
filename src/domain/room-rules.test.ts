import { describe, expect, it } from "vitest";
import { displayNameKey, joinBlock, suggestDisplayName } from "./room-rules";

describe("joinBlock", () => {
  it("allows a normal join", () => {
    expect(joinBlock(3)).toBeNull();
  });

  it("caps rooms at 200", () => {
    expect(joinBlock(199)).toBeNull();
    expect(joinBlock(200)).toBe("FULL");
  });
});

describe("display names", () => {
  it("keys are case- and space-insensitive", () => {
    expect(displayNameKey("  Priya   S ")).toBe(displayNameKey("priya s"));
  });

  it("suggests the surname initial first", () => {
    expect(suggestDisplayName("Priya", new Set(["priya"]), "Priya Sharma")).toBe("Priya S.");
  });

  it("falls back to a number", () => {
    expect(suggestDisplayName("Priya", new Set(["priya", "priya s."]), "Priya Sharma")).toBe("Priya 2");
    expect(suggestDisplayName("Priya", new Set(["priya", "priya 2"]))).toBe("Priya 3");
  });

  it("keeps suggestions within 40 characters", () => {
    const long = "x".repeat(40);
    const s = suggestDisplayName(long, new Set([displayNameKey(long)]));
    expect(s.length).toBeLessThanOrEqual(40);
    expect(displayNameKey(s)).not.toBe(displayNameKey(long));
  });
});
