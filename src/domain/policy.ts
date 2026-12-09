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
] as const;

export type Action = (typeof ACTIONS)[number];

const ANY: readonly RoomStatus[] = [
  "DRAFT",
  "OPEN",
  "LOCKED",
  "ASSIGNED",
  "GIFT_DROP",
  "COLLECTION",
  "GUESSING",
  "REVEALED",
  "ARCHIVED",
  "CANCELLED",
];

const RULES: Record<Action, { roles: readonly Role[]; phases: readonly RoomStatus[] }> = {
  "room.view": { roles: ["admin", "participant"], phases: ANY },
  "room.manage": { roles: ["admin"], phases: ANY },
  "room.update": { roles: ["admin"], phases: ["DRAFT"] },
  "room.publish": { roles: ["admin"], phases: ["DRAFT"] },
  "room.share": { roles: ["admin"], phases: ["OPEN"] },
  "room.join": { roles: ["joiner"], phases: ["OPEN"] },
  "room.leave": { roles: ["participant"], phases: ["OPEN"] },
  "participant.remove": { roles: ["admin"], phases: ["OPEN"] },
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
