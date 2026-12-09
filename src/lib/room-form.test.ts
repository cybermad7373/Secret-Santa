import { describe, expect, it } from "vitest";
import { parseRoomForm } from "./room-form";

const now = new Date("2026-12-01T12:00:00Z");

const valid: Record<string, string> = {
  name: "  Office party  ",
  description: "",
  expectedCount: "12",
  budgetMin: "10",
  budgetMax: "25.50",
  currency: "usd",
  timezone: "Asia/Kolkata",
  joinDeadline: "2026-12-10T18:00",
  dropStart: "2026-12-15T09:00",
  dropEnd: "2026-12-17T18:00",
  collectionAt: "2026-12-18T12:00",
  guessOpenAt: "2026-12-18T12:00",
  revealAt: "2026-12-19T17:00",
  location: "Reception desk",
  allowedDomains: "@corp.com",
  adminParticipates: "on",
  assignmentMode: "RANDOM",
  scoringEnabled: "on",
  archiveAfterDays: "30",
  archiveMode: "KEEP_PUBLIC",
};

describe("parseRoomForm", () => {
  it("parses a valid form", () => {
    const r = parseRoomForm(valid, now);
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.data.name).toBe("Office party");
    expect(r.data.description).toBeNull();
    expect(r.data.currency).toBe("USD");
    expect(r.data.budgetMax).toBe("25.50");
    expect(r.data.dates.joinDeadline?.toISOString()).toBe("2026-12-10T12:30:00.000Z");
    expect(r.data.allowedDomains).toEqual(["corp.com"]);
    expect(r.data.adminParticipates).toBe(true);
    expect(r.data.scoringEnabled).toBe(true);
  });

  it("treats missing checkboxes as false", () => {
    const rest = { ...valid };
    delete rest.adminParticipates;
    delete rest.scoringEnabled;
    const r = parseRoomForm(rest, now);
    expect(r.ok && r.data.adminParticipates).toBe(false);
    expect(r.ok && r.data.scoringEnabled).toBe(false);
  });

  it("reports field errors", () => {
    const r = parseRoomForm({ ...valid, name: " ", budgetMin: "30", currency: "dollars" }, now);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors).sort()).toEqual(["budgetMax", "currency", "name"]);
  });

  it("reports date ordering and past dates", () => {
    const r = parseRoomForm(
      { ...valid, joinDeadline: "2026-11-01T10:00", revealAt: "2026-12-18T11:00" },
      now,
    );
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors.revealAt).toMatch(/after/);
  });

  it("rejects invalid domains and time zones", () => {
    const r = parseRoomForm({ ...valid, allowedDomains: "corp", timezone: "Nowhere/City" }, now);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors.allowedDomains).toBeDefined();
    expect(r.errors.timezone).toBeDefined();
  });
});
