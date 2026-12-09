import { describe, expect, it } from "vitest";
import {
  dateOrderErrors,
  displayNameKey,
  emailDomainAllowed,
  joinBlock,
  parseDomainList,
  publishErrors,
  suggestDisplayName,
  type RoomDates,
} from "./room-rules";

const day = 24 * 3600 * 1000;
const now = new Date("2026-12-01T12:00:00Z");
const at = (days: number) => new Date(now.getTime() + days * day);

const goodDates: RoomDates = {
  joinDeadline: at(5),
  dropStart: at(7),
  dropEnd: at(9),
  collectionAt: at(9),
  guessOpenAt: at(10),
  revealAt: at(11),
};

describe("dateOrderErrors (SPEC §3.2)", () => {
  it("accepts the spec ordering, including the ≤ steps", () => {
    expect(dateOrderErrors(goodDates)).toEqual([]);
    expect(dateOrderErrors({ ...goodDates, guessOpenAt: goodDates.collectionAt })).toEqual([]);
  });

  it("requires strict order where the spec uses <", () => {
    expect(dateOrderErrors({ ...goodDates, dropStart: goodDates.joinDeadline }).map((e) => e.field)).toEqual([
      "dropStart",
    ]);
    expect(dateOrderErrors({ ...goodDates, revealAt: goodDates.guessOpenAt }).map((e) => e.field)).toEqual([
      "revealAt",
    ]);
  });

  it("flags a collection before the drop ends", () => {
    expect(dateOrderErrors({ ...goodDates, collectionAt: at(8) }).map((e) => e.field)).toEqual([
      "collectionAt",
    ]);
  });

  it("reports missing dates", () => {
    expect(dateOrderErrors({ ...goodDates, dropEnd: null }).map((e) => e.field)).toEqual(["dropEnd"]);
  });
});

describe("publishErrors", () => {
  it("passes a valid future room", () => {
    expect(publishErrors(goodDates, now)).toEqual([]);
  });

  it("requires every date to be in the future", () => {
    const errors = publishErrors({ ...goodDates, joinDeadline: at(-1) }, now);
    expect(errors.map((e) => e.field)).toEqual(["joinDeadline"]);
  });
});

describe("emailDomainAllowed", () => {
  it("allows any domain when the list is empty", () => {
    expect(emailDomainAllowed("a@b.com", [])).toBe(true);
  });

  it("matches the exact domain, case-insensitively", () => {
    expect(emailDomainAllowed("a@Corp.com", ["corp.com"])).toBe(true);
    expect(emailDomainAllowed("a@mail.corp.com", ["corp.com"])).toBe(false);
    expect(emailDomainAllowed("a@corp.com.evil.io", ["corp.com"])).toBe(false);
  });
});

describe("parseDomainList", () => {
  it("splits, lowercases and strips @", () => {
    expect(parseDomainList(" @Corp.com, team.io;\nexample.co.uk ")).toEqual({
      domains: ["corp.com", "team.io", "example.co.uk"],
      invalid: [],
    });
  });

  it("drops duplicates and reports invalid entries", () => {
    expect(parseDomainList("corp.com corp.com not_a_domain")).toEqual({
      domains: ["corp.com"],
      invalid: ["not_a_domain"],
    });
  });
});

describe("joinBlock", () => {
  const room = { joinDeadline: at(1), allowedDomains: [] as string[] };

  it("allows a normal join", () => {
    expect(joinBlock(room, "a@b.com", 3, now)).toBeNull();
  });

  it("closes joins at the deadline", () => {
    expect(joinBlock({ ...room, joinDeadline: now }, "a@b.com", 3, now)).toBe("DEADLINE_PASSED");
  });

  it("enforces allowed domains", () => {
    expect(joinBlock({ ...room, allowedDomains: ["corp.com"] }, "a@b.com", 3, now)).toBe(
      "DOMAIN_NOT_ALLOWED",
    );
  });

  it("caps rooms at 200", () => {
    expect(joinBlock(room, "a@b.com", 199, now)).toBeNull();
    expect(joinBlock(room, "a@b.com", 200, now)).toBe("FULL");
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
