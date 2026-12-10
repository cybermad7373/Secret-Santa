/**
 * Room state machine (SPEC §3). Pure: callers apply transitions inside a
 * transaction and write the audit entry there.
 *
 * There are no deadlines. The host moves the room forward one step at a time,
 * and every step is one-way: a step is only possible once the one before it
 * is done, and nothing can be undone.
 */

export const ROOM_STATUSES = [
  "DRAFT",
  "OPEN",
  "LOCKED",
  "ASSIGNED",
  "REVEALED",
  "ARCHIVED",
  "CANCELLED",
] as const;

export type RoomStatus = (typeof ROOM_STATUSES)[number];

export type Transition = { from: RoomStatus; to: RoomStatus; action: string };

/** The happy path, in order. Each status is reached only from the one before it. */
export const ROOM_PATH: readonly RoomStatus[] = [
  "DRAFT",
  "OPEN",
  "LOCKED",
  "ASSIGNED",
  "REVEALED",
  "ARCHIVED",
];

/** States a room can still be cancelled from: anything before the reveal. */
export const CANCELLABLE: readonly RoomStatus[] = ["DRAFT", "OPEN", "LOCKED", "ASSIGNED"];

export const TRANSITIONS: readonly Transition[] = [
  { from: "DRAFT", to: "OPEN", action: "room.publish" },
  { from: "OPEN", to: "LOCKED", action: "room.lock" },
  { from: "LOCKED", to: "ASSIGNED", action: "room.assign" },
  { from: "ASSIGNED", to: "REVEALED", action: "room.reveal" },
  { from: "REVEALED", to: "ARCHIVED", action: "room.archive" },
  ...CANCELLABLE.map((from) => ({ from, to: "CANCELLED" as const, action: "room.cancel" })),
];

export function canTransition(from: RoomStatus, to: RoomStatus): boolean {
  return TRANSITIONS.some((t) => t.from === from && t.to === to);
}

export function transitionAction(from: RoomStatus, to: RoomStatus): string {
  const t = TRANSITIONS.find((x) => x.from === from && x.to === to);
  if (!t) throw new Error(`Illegal transition ${from} → ${to}`);
  return t.action;
}

/** The next status on the happy path, or null at the end or when cancelled. */
export function nextStatus(status: RoomStatus): RoomStatus | null {
  const i = ROOM_PATH.indexOf(status);
  return i >= 0 && i < ROOM_PATH.length - 1 ? ROOM_PATH[i + 1] : null;
}

export function isTerminal(status: RoomStatus): boolean {
  return status === "ARCHIVED" || status === "CANCELLED";
}
