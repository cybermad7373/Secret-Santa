import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-origin paths", () => {
    expect(safeNext("/join/abc")).toBe("/join/abc");
    expect(safeNext("/r/ABCDEFGH?x=1")).toBe("/r/ABCDEFGH?x=1");
  });

  it("rejects anything that could leave the site", () => {
    for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "evil.com", "", "/a\nb", null, 42]) {
      expect(safeNext(bad)).toBe("/");
    }
  });
});
