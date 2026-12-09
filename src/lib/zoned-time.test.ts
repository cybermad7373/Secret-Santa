import { describe, expect, it } from "vitest";
import { isValidTimeZone, utcToZonedInput, zonedToUtc } from "./zoned-time";

describe("zonedToUtc", () => {
  it("converts a wall time in a fixed-offset zone", () => {
    expect(zonedToUtc("2026-12-20T18:30", "Asia/Kolkata")?.toISOString()).toBe("2026-12-20T13:00:00.000Z");
  });

  it("handles daylight saving time", () => {
    // New York is UTC-5 in December and UTC-4 in July.
    expect(zonedToUtc("2026-12-20T09:00", "America/New_York")?.toISOString()).toBe(
      "2026-12-20T14:00:00.000Z",
    );
    expect(zonedToUtc("2026-07-20T09:00", "America/New_York")?.toISOString()).toBe(
      "2026-07-20T13:00:00.000Z",
    );
  });

  it("treats UTC as identity", () => {
    expect(zonedToUtc("2026-01-01T00:00", "UTC")?.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });

  it("rejects malformed input", () => {
    expect(zonedToUtc("2026-13-01T00:00", "UTC")).toBeNull();
    expect(zonedToUtc("tomorrow", "UTC")).toBeNull();
    expect(zonedToUtc("2026-01-01T00:00", "Not/AZone")).toBeNull();
  });
});

describe("utcToZonedInput", () => {
  it("round-trips with zonedToUtc", () => {
    for (const tz of ["Asia/Kolkata", "America/New_York", "Europe/London", "Pacific/Auckland"]) {
      const wall = "2026-12-20T18:45";
      expect(utcToZonedInput(zonedToUtc(wall, tz)!, tz)).toBe(wall);
    }
  });

  it("uses 00 for midnight, not 24", () => {
    expect(utcToZonedInput(new Date("2026-12-20T00:00:00Z"), "UTC")).toBe("2026-12-20T00:00");
  });
});

describe("isValidTimeZone", () => {
  it("accepts IANA names and rejects others", () => {
    expect(isValidTimeZone("Europe/Berlin")).toBe(true);
    expect(isValidTimeZone("Mars/Olympus")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
  });
});
