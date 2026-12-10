import { describe, expect, it } from "vitest";
import { parseRoomForm } from "./room-form";

const valid: Record<string, string> = {
  name: "  Office party  ",
  description: "",
  budgetMin: "10",
  budgetMax: "25.50",
  currency: "usd",
  location: "Reception desk",
  adminParticipates: "on",
};

describe("parseRoomForm", () => {
  it("parses a valid form", () => {
    const r = parseRoomForm(valid);
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.data).toEqual({
      name: "Office party",
      description: null,
      budgetMin: "10",
      budgetMax: "25.50",
      currency: "USD",
      location: "Reception desk",
      adminParticipates: true,
    });
  });

  it("needs only a name and a currency", () => {
    const r = parseRoomForm({ name: "Team", currency: "INR" });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    expect(r.data.budgetMin).toBeNull();
    expect(r.data.location).toBeNull();
    expect(r.data.adminParticipates).toBe(false);
  });

  it("ignores fields that no longer exist", () => {
    const r = parseRoomForm({ ...valid, joinDeadline: "2020-01-01T00:00", allowedDomains: "x" });
    expect(r.ok).toBe(true);
  });

  it("requires a name", () => {
    const r = parseRoomForm({ ...valid, name: "   " });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.name).toBeDefined();
  });

  it("rejects a bad currency and bad amounts", () => {
    const r = parseRoomForm({ ...valid, currency: "dollars", budgetMin: "ten" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.currency).toBeDefined();
      expect(r.errors.budgetMin).toBeDefined();
    }
  });

  it("requires min ≤ max", () => {
    const r = parseRoomForm({ ...valid, budgetMin: "50", budgetMax: "20" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.budgetMax).toMatch(/at least/);
  });

  it("enforces text limits", () => {
    const r = parseRoomForm({ ...valid, location: "x".repeat(201) });
    expect(r.ok).toBe(false);
  });
});
