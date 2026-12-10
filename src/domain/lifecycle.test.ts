import { describe, expect, it } from "vitest";
import {
  ROOM_PATH,
  ROOM_STATUSES,
  TRANSITIONS,
  canTransition,
  isTerminal,
  nextStatus,
  type RoomStatus,
} from "./lifecycle";

describe("lifecycle transitions (SPEC §3.1)", () => {
  const allowed: [RoomStatus, RoomStatus][] = [
    ["DRAFT", "OPEN"],
    ["OPEN", "LOCKED"],
    ["LOCKED", "ASSIGNED"],
    ["ASSIGNED", "REVEALED"],
    ["REVEALED", "ARCHIVED"],
    ...(["DRAFT", "OPEN", "LOCKED", "ASSIGNED"] as const).map(
      (s) => [s, "CANCELLED"] as [RoomStatus, RoomStatus],
    ),
  ];

  it("allows exactly the transitions in the spec", () => {
    for (const from of ROOM_STATUSES) {
      for (const to of ROOM_STATUSES) {
        const expected = allowed.some(([f, t]) => f === from && t === to);
        expect(canTransition(from, to), `${from} → ${to}`).toBe(expected);
      }
    }
  });

  it("never goes backwards: no step can be undone", () => {
    for (const t of TRANSITIONS) {
      if (t.to === "CANCELLED") continue;
      expect(ROOM_PATH.indexOf(t.to)).toBe(ROOM_PATH.indexOf(t.from) + 1);
    }
  });

  it("table has no duplicates", () => {
    const keys = TRANSITIONS.map((t) => `${t.from}>${t.to}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("walks the happy path one step at a time", () => {
    expect(nextStatus("DRAFT")).toBe("OPEN");
    expect(nextStatus("OPEN")).toBe("LOCKED");
    expect(nextStatus("LOCKED")).toBe("ASSIGNED");
    expect(nextStatus("ASSIGNED")).toBe("REVEALED");
    expect(nextStatus("REVEALED")).toBe("ARCHIVED");
    expect(nextStatus("ARCHIVED")).toBeNull();
    expect(nextStatus("CANCELLED")).toBeNull();
  });

  it("marks only ARCHIVED and CANCELLED as terminal", () => {
    expect(ROOM_STATUSES.filter(isTerminal)).toEqual(["ARCHIVED", "CANCELLED"]);
  });
});
