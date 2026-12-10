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

const SEATED = ["participant", "adminParticipant"];
const PRE_REVEAL: RoomStatus[] = ["DRAFT", "OPEN", "LOCKED", "ASSIGNED"];

const EXPECTED: Record<Action, { actors: string[]; phases: RoomStatus[] }> = {
  "room.view": { actors: [...ADMINS, "participant"], phases: ALL },
  "room.manage": { actors: ADMINS, phases: ALL },
  "room.update": { actors: ADMINS, phases: PRE_REVEAL },
  "room.publish": { actors: ADMINS, phases: ["DRAFT"] },
  "room.share": { actors: ADMINS, phases: ["OPEN"] },
  "room.join": { actors: ["outsider", "left", "admin", "coAdmin"], phases: ["OPEN"] },
  "room.leave": { actors: ["participant", "adminParticipant"], phases: ["OPEN"] },
  "participant.remove": { actors: ADMINS, phases: ["OPEN"] },
  "room.lock": { actors: ADMINS, phases: ["OPEN"] },
  "room.assign": { actors: ADMINS, phases: ["LOCKED"] },
  "room.reveal": { actors: ADMINS, phases: ["ASSIGNED"] },
  "room.archive": { actors: ADMINS, phases: ["REVEALED"] },
  "room.cancel": { actors: ADMINS, phases: PRE_REVEAL },
  "match.view": { actors: SEATED, phases: ["ASSIGNED", "REVEALED", "ARCHIVED"] },
  "match.acknowledge": { actors: SEATED, phases: ["ASSIGNED"] },
  "gift.place": { actors: SEATED, phases: ["ASSIGNED"] },
  "card.write": { actors: SEATED, phases: ["ASSIGNED"] },
  "reveal.view": { actors: [...ADMINS, "participant"], phases: ["REVEALED", "ARCHIVED"] },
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

describe("host never reads secrets through the host role (SPEC §1)", () => {
  for (const action of ["match.view", "card.write", "match.acknowledge", "gift.place"] as const) {
    for (const who of ["admin", "coAdmin"]) {
      it(`${who} without a seat cannot ${action} in any phase`, () => {
        for (const status of ROOM_STATUSES) expect(can(ACTORS[who], action, { status }).ok).toBe(false);
      });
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
