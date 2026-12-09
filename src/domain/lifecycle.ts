/**
 * Room state machine (SPEC §3). Pure: callers apply transitions inside a
 * transaction and write the audit entry there.
 */

export const ROOM_STATUSES = [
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
] as const;

export type RoomStatus = (typeof ROOM_STATUSES)[number];

export type Transition = { from: RoomStatus; to: RoomStatus; action: string };

const CANCELLABLE: RoomStatus[] = [
  "DRAFT",
  "OPEN",
  "LOCKED",
  "ASSIGNED",
  "GIFT_DROP",
  "COLLECTION",
  "GUESSING",
];

export const TRANSITIONS: readonly Transition[] = [
  { from: "DRAFT", to: "OPEN", action: "room.publish" },
  { from: "OPEN", to: "LOCKED", action: "room.lock" },
  { from: "LOCKED", to: "OPEN", action: "room.reopen" },
  { from: "LOCKED", to: "ASSIGNED", action: "room.assign" },
  { from: "ASSIGNED", to: "GIFT_DROP", action: "room.advance" },
  { from: "GIFT_DROP", to: "COLLECTION", action: "room.advance" },
  { from: "COLLECTION", to: "GUESSING", action: "room.advance" },
  // Guessing disabled (SPEC §3.8).
  { from: "COLLECTION", to: "REVEALED", action: "room.reveal" },
  { from: "GUESSING", to: "REVEALED", action: "room.reveal" },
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

export function isTerminal(status: RoomStatus): boolean {
  return status === "ARCHIVED" || status === "CANCELLED";
}
