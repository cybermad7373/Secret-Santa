import type { RoomStatus } from "./lifecycle";

/**
 * Central authorization (SPEC §9.2, ARCHITECTURE §7): role and phase are
 * checked together from one table. Every mutating service calls `can` on the
 * server; hiding a button is never the control.
 */

export type AdminRole = "OWNER" | "CO_ADMIN";
export type SeatStatus = "ACTIVE" | "LEFT" | "REMOVED" | "WITHDRAWN";

export type Actor =
  | { kind: "anonymous" }
  | {
      kind: "user";
      /** The user's admin role in this room, if any. */
      admin: AdminRole | null;
      /** The user's participant seat in this room, if any. */
      seat: SeatStatus | null;
    };

/**
 * - admin: owner or co-admin
 * - participant: holds an active seat
 * - joiner: signed in with no seat, or a seat they left themselves
 *   (removed and withdrawn people cannot rejoin on their own)
 */
type Role = "admin" | "participant" | "joiner";

export const ACTIONS = [
  "room.view",
  "room.manage",
  "room.update",
  "room.publish",
  "room.share",
  "room.join",
  "room.leave",
  "participant.remove",
  // Host steps (SPEC §3.1): one button each, one-way, in order.
  "room.lock",
  "room.assign",
  "room.reveal",
  "room.archive",
  "room.cancel",
  // Participant secrets: only ever the caller's own slice.
  "match.view",
  "match.acknowledge",
  "gift.place",
  "card.write",
  "reveal.view",
] as const;

export type Action = (typeof ACTIONS)[number];

const ANY: readonly RoomStatus[] = [
  "DRAFT",
  "OPEN",
  "LOCKED",
  "ASSIGNED",
  "REVEALED",
  "ARCHIVED",
  "CANCELLED",
];

const BEFORE_REVEAL: readonly RoomStatus[] = ["DRAFT", "OPEN", "LOCKED", "ASSIGNED"];
const AFTER_DRAW: readonly RoomStatus[] = ["ASSIGNED", "REVEALED", "ARCHIVED"];

const RULES: Record<Action, { roles: readonly Role[]; phases: readonly RoomStatus[] }> = {
  "room.view": { roles: ["admin", "participant"], phases: ANY },
  "room.manage": { roles: ["admin"], phases: ANY },
  "room.update": { roles: ["admin"], phases: BEFORE_REVEAL },
  "room.publish": { roles: ["admin"], phases: ["DRAFT"] },
  "room.share": { roles: ["admin"], phases: ["OPEN"] },
  "room.join": { roles: ["joiner"], phases: ["OPEN"] },
  "room.leave": { roles: ["participant"], phases: ["OPEN"] },
  "participant.remove": { roles: ["admin"], phases: ["OPEN"] },
  "room.lock": { roles: ["admin"], phases: ["OPEN"] },
  "room.assign": { roles: ["admin"], phases: ["LOCKED"] },
  "room.reveal": { roles: ["admin"], phases: ["ASSIGNED"] },
  "room.archive": { roles: ["admin"], phases: ["REVEALED"] },
  "room.cancel": { roles: ["admin"], phases: BEFORE_REVEAL },
  // Admin powers never widen what a seat can read (SPEC §1): these need a seat.
  "match.view": { roles: ["participant"], phases: AFTER_DRAW },
  "match.acknowledge": { roles: ["participant"], phases: ["ASSIGNED"] },
  "gift.place": { roles: ["participant"], phases: ["ASSIGNED"] },
  "card.write": { roles: ["participant"], phases: ["ASSIGNED"] },
  // After the reveal everyone in the room, host included, sees the full list.
  "reveal.view": { roles: ["admin", "participant"], phases: ["REVEALED", "ARCHIVED"] },
};

export type Decision =
  { ok: true } | { ok: false; code: "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_ALLOWED_IN_PHASE" };

function rolesOf(actor: Actor): Role[] {
  if (actor.kind === "anonymous") return [];
  const roles: Role[] = [];
  if (actor.admin) roles.push("admin");
  if (actor.seat === "ACTIVE") roles.push("participant");
  if (actor.seat === null || actor.seat === "LEFT") roles.push("joiner");
  return roles;
}

export function can(actor: Actor, action: Action, room: { status: RoomStatus }): Decision {
  if (actor.kind === "anonymous") return { ok: false, code: "UNAUTHENTICATED" };
  const rule = RULES[action];
  if (!rolesOf(actor).some((r) => rule.roles.includes(r))) return { ok: false, code: "FORBIDDEN" };
  if (!rule.phases.includes(room.status)) return { ok: false, code: "NOT_ALLOWED_IN_PHASE" };
  return { ok: true };
}
