import { describe, expect, it } from "vitest";
import { ROOM_STATUSES, TRANSITIONS, canTransition, isTerminal, type RoomStatus } from "./lifecycle";

describe("lifecycle transitions (SPEC §3.1)", () => {
  const allowed: [RoomStatus, RoomStatus][] = [
    ["DRAFT", "OPEN"],
    ["OPEN", "LOCKED"],
    ["LOCKED", "OPEN"],
    ["LOCKED", "ASSIGNED"],
    ["ASSIGNED", "GIFT_DROP"],
    ["GIFT_DROP", "COLLECTION"],
    ["COLLECTION", "GUESSING"],
    ["COLLECTION", "REVEALED"],
    ["GUESSING", "REVEALED"],
    ["REVEALED", "ARCHIVED"],
    ...(["DRAFT", "OPEN", "LOCKED", "ASSIGNED", "GIFT_DROP", "COLLECTION", "GUESSING"] as const).map(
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

  it("table has no duplicates", () => {
    const keys = TRANSITIONS.map((t) => `${t.from}>${t.to}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("marks only ARCHIVED and CANCELLED as terminal", () => {
    expect(ROOM_STATUSES.filter(isTerminal)).toEqual(["ARCHIVED", "CANCELLED"]);
  });
});
