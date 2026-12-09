import { describe, expect, it } from "vitest";
import { ROOM_STATUSES, type RoomStatus } from "./lifecycle";
import { ACTIONS, can, type Action, type Actor } from "./policy";

/**
 * Authorization matrix: every action × every kind of actor × every phase.
 * The expectations below are written out independently of the policy table,
 * so a change to the table must be mirrored here on purpose.
 */

const ACTORS: Record<string, Actor> = {
  anonymous: { kind: "anonymous" },
  outsider: { kind: "user", admin: null, seat: null },
  participant: { kind: "user", admin: null, seat: "ACTIVE" },
  left: { kind: "user", admin: null, seat: "LEFT" },
  removed: { kind: "user", admin: null, seat: "REMOVED" },
  withdrawn: { kind: "user", admin: null, seat: "WITHDRAWN" },
  admin: { kind: "user", admin: "OWNER", seat: null },
  coAdmin: { kind: "user", admin: "CO_ADMIN", seat: null },
  adminParticipant: { kind: "user", admin: "OWNER", seat: "ACTIVE" },
};

const ADMINS = ["admin", "coAdmin", "adminParticipant"];
const ALL: RoomStatus[] = [...ROOM_STATUSES];

const EXPECTED: Record<Action, { actors: string[]; phases: RoomStatus[] }> = {
  "room.view": { actors: [...ADMINS, "participant"], phases: ALL },
  "room.manage": { actors: ADMINS, phases: ALL },
  "room.update": { actors: ADMINS, phases: ["DRAFT"] },
  "room.publish": { actors: ADMINS, phases: ["DRAFT"] },
  "room.share": { actors: ADMINS, phases: ["OPEN"] },
  "room.join": { actors: ["outsider", "left", "admin", "coAdmin"], phases: ["OPEN"] },
  "room.leave": { actors: ["participant", "adminParticipant"], phases: ["OPEN"] },
  "participant.remove": { actors: ADMINS, phases: ["OPEN"] },
};

describe("policy.can matrix", () => {
  it("covers every action", () => {
    expect(Object.keys(EXPECTED).sort()).toEqual([...ACTIONS].sort());
  });

  for (const action of ACTIONS) {
    for (const [name, actor] of Object.entries(ACTORS)) {
      for (const status of ROOM_STATUSES) {
        const { actors, phases } = EXPECTED[action];
        const allowed = actors.includes(name) && phases.includes(status);
        it(`${action} / ${name} / ${status} → ${allowed ? "allow" : "deny"}`, () => {
          expect(can(actor, action, { status }).ok).toBe(allowed);
        });
      }
    }
  }
});

describe("policy.can denial codes", () => {
  it("asks anonymous callers to sign in", () => {
    expect(can(ACTORS.anonymous, "room.join", { status: "OPEN" })).toEqual({
      ok: false,
      code: "UNAUTHENTICATED",
    });
  });

  it("reports the wrong role before the wrong phase", () => {
    expect(can(ACTORS.outsider, "room.publish", { status: "OPEN" })).toEqual({
      ok: false,
      code: "FORBIDDEN",
    });
  });

  it("reports the wrong phase for the right role", () => {
    expect(can(ACTORS.admin, "room.publish", { status: "OPEN" })).toEqual({
      ok: false,
      code: "NOT_ALLOWED_IN_PHASE",
    });
  });
});
