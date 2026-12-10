import "server-only";
import { randomInt } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/client";
import type { Viewer } from "@/server/auth/current-user";
import { can, type Actor } from "@/domain/policy";
import { drawNames, MIN_PARTICIPANTS } from "@/domain/assignment";
import { ROOM_LIMITS } from "@/domain/room-rules";
import {
  giverOf,
  readCard,
  receiverOf,
  revealedDescriptions,
  revealedPairs,
  saveAssignments,
  saveCard,
  shredRoom,
} from "@/server/db/secrets";
import { ServiceError } from "./errors";
import { applyTransition } from "./transitions";
import { actorFor, authorize, lockRoom } from "./rooms";

/**
 * The host's one-way steps (SPEC §3.1) and each participant's own secrets.
 *
 * Steps: Freeze (OPEN → LOCKED), Draw names (LOCKED → ASSIGNED), Reveal
 * (ASSIGNED → REVEALED), Close (REVEALED → ARCHIVED), Cancel (any step
 * before the reveal → CANCELLED). Each runs under the room row lock, checks
 * `policy.can`, and moves the status with a version guard, so a double click
 * or two hosts pressing at once applies the step exactly once.
 *
 * The host never gets another person's receiver or card back from any
 * function here; host-facing reads are counts only.
 */

type Tx = Prisma.TransactionClient;

export type StepError = "NOT_ENOUGH_PEOPLE" | "NAME_MISMATCH";

export class StepRefused extends ServiceError {
  constructor(readonly reason: StepError) {
    super("VALIDATION", reason);
  }
}

async function loadRoom(tx: Tx, roomId: string) {
  await lockRoom(tx, roomId);
  const room = await tx.room.findUnique({
    where: { id: roomId },
    select: { id: true, status: true, version: true, name: true },
  });
  if (!room) throw new ServiceError("NOT_FOUND");
  return room;
}

const activeSeats = (tx: Tx, roomId: string) =>
  tx.participant.findMany({
    where: { roomId, status: "ACTIVE" },
    orderBy: { joinedAt: "asc" },
    select: { id: true },
  });

// ---------- Host steps ----------

/** OPEN → LOCKED: nobody can join or leave any more. */
export async function freezeRoom(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "room.lock", room);
    const count = await tx.participant.count({ where: { roomId, status: "ACTIVE" } });
    if (count < MIN_PARTICIPANTS) throw new StepRefused("NOT_ENOUGH_PEOPLE");
    await applyTransition(tx, room, "LOCKED", viewer.id, { lockedAt: new Date() });
  });
}

/** LOCKED → ASSIGNED: draw names and store the pairs encrypted. */
export async function drawRoom(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      const room = await loadRoom(tx, roomId);
      authorize(await actorFor(tx, roomId, viewer), "room.assign", room);
      const seats = await activeSeats(tx, roomId);
      if (seats.length < MIN_PARTICIPANTS) throw new StepRefused("NOT_ENOUGH_PEOPLE");

      const pairs = drawNames(
        seats.map((s) => s.id),
        (n) => randomInt(n),
      );
      await saveAssignments(tx, roomId, pairs);
      await tx.participant.updateMany({
        where: { roomId },
        data: { acknowledgedAt: null, giftPlacedAt: null },
      });
      await applyTransition(tx, room, "ASSIGNED", viewer.id, { drawnAt: new Date() });
    },
    { timeout: 20_000 },
  );
}

/** ASSIGNED → REVEALED: everyone sees the pairs, descriptions and their own message. */
export async function revealRoom(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "room.reveal", room);
    await applyTransition(tx, room, "REVEALED", viewer.id, { revealedAt: new Date() });
  });
}

/** REVEALED → ARCHIVED: read-only from now on. */
export async function closeRoom(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "room.archive", room);
    await applyTransition(tx, room, "ARCHIVED", viewer.id, { archivedAt: new Date() });
  });
}

/** Any step before the reveal → CANCELLED. The host types the room name to confirm. */
export async function cancelRoom(viewer: Viewer, roomId: string, typedName: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "room.cancel", room);
    const norm = (s: string) => s.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
    if (norm(typedName) !== norm(room.name)) throw new StepRefused("NAME_MISMATCH");
    await shredRoom(tx, roomId);
    await applyTransition(tx, room, "CANCELLED", viewer.id, { cancelledAt: new Date() });
  });
}

// ---------- Participant: own secrets only ----------

async function mySeatFor(tx: Tx, roomId: string, viewer: Viewer) {
  return tx.participant.findFirst({
    where: { roomId, userId: viewer.id, status: "ACTIVE" },
    select: { id: true, giftPlacedAt: true },
  });
}

/** "I've seen my match." Idempotent. */
export async function acknowledgeMatch(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "match.acknowledge", room);
    await tx.participant.updateMany({
      where: { roomId, userId: viewer.id, status: "ACTIVE", acknowledgedAt: null },
      data: { acknowledgedAt: new Date() },
    });
  });
}

/** "I've placed the gift." Idempotent; unlocks the card. */
export async function markGiftPlaced(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "gift.place", room);
    await tx.participant.updateMany({
      where: { roomId, userId: viewer.id, status: "ACTIVE", giftPlacedAt: null },
      data: { giftPlacedAt: new Date() },
    });
  });
}

/**
 * Saves the card the caller writes to their receiver: a description that is
 * public at the reveal and a private message. Locked until the gift is placed.
 * Empty text clears that field.
 */
export async function saveMyCard(
  viewer: Viewer,
  roomId: string,
  content: { description: string; message: string },
): Promise<void> {
  if (
    content.description.length > ROOM_LIMITS.cardDescription ||
    content.message.length > ROOM_LIMITS.cardMessage
  ) {
    throw new ServiceError("VALIDATION");
  }
  await prisma.$transaction(async (tx) => {
    const room = await loadRoom(tx, roomId);
    authorize(await actorFor(tx, roomId, viewer), "card.write", room);
    const seat = await mySeatFor(tx, roomId, viewer);
    if (!seat) throw new ServiceError("FORBIDDEN");
    if (!seat.giftPlacedAt) throw new ServiceError("GIFT_NOT_PLACED");
    await saveCard(tx, roomId, seat.id, content);
  });
}

// ---------- Reads for the room page ----------

export type SecretView = {
  /** After the draw, for a seated caller: who they give to. */
  match: {
    receiverName: string;
    myCard: { description: string | null; message: string | null } | null;
    acknowledged: boolean;
    giftPlaced: boolean;
  } | null;
  /** After the reveal. */
  reveal: {
    /** Public: the pair list and each Santa's description of their receiver. */
    pairs: { giverName: string; receiverName: string; description: string | null }[];
    /** For a seated caller: their Santa and the private message they left. */
    mySanta: { name: string; message: string | null } | null;
  } | null;
  /** Host only, counts only: never who or which. */
  progress: { total: number; acknowledged: number; giftsPlaced: number; cards: number } | null;
};

/**
 * Everything secret the room page may show this viewer, and nothing more.
 * Each branch is gated by `policy.can` for the viewer's own role and phase.
 */
export async function getSecretView(
  viewer: Viewer,
  room: { id: string; status: Prisma.RoomModel["status"] },
  actor: Actor,
): Promise<SecretView> {
  const view: SecretView = { match: null, reveal: null, progress: null };

  return prisma.$transaction(async (tx) => {
    const seat = await tx.participant.findFirst({
      where: { roomId: room.id, userId: viewer.id, status: "ACTIVE" },
      select: { id: true, acknowledgedAt: true, giftPlacedAt: true },
    });

    if (seat && can(actor, "match.view", room).ok) {
      const receiverId = await receiverOf(tx, room.id, seat.id);
      if (receiverId) {
        const receiver = await tx.participant.findUnique({
          where: { id: receiverId },
          select: { displayName: true },
        });
        view.match = {
          receiverName: receiver?.displayName ?? "Former participant",
          myCard: await readCard(tx, room.id, seat.id),
          acknowledged: seat.acknowledgedAt !== null,
          giftPlaced: seat.giftPlacedAt !== null,
        };
      }
    }

    if (can(actor, "reveal.view", room).ok) {
      const [pairs, descriptions] = await Promise.all([
        revealedPairs(tx, room.id),
        revealedDescriptions(tx, room.id),
      ]);
      const names = new Map(
        (
          await tx.participant.findMany({
            where: { roomId: room.id },
            select: { id: true, displayName: true },
          })
        ).map((p) => [p.id, p.displayName]),
      );
      const name = (id: string) => names.get(id) ?? "Former participant";
      let mySanta: { name: string; message: string | null } | null = null;
      if (seat) {
        const giverId = await giverOf(tx, room.id, seat.id);
        if (giverId) {
          const card = await readCard(tx, room.id, giverId);
          mySanta = { name: name(giverId), message: card?.message ?? null };
        }
      }
      view.reveal = {
        pairs: pairs
          .map((p) => ({
            giverName: name(p.giver),
            receiverName: name(p.receiver),
            description: descriptions.get(p.giver) ?? null,
          }))
          .sort((a, b) => a.giverName.localeCompare(b.giverName)),
        mySanta,
      };
    }

    if (can(actor, "room.manage", room).ok && room.status !== "DRAFT") {
      const [total, acknowledged, giftsPlaced, cards] = await Promise.all([
        tx.participant.count({ where: { roomId: room.id, status: "ACTIVE" } }),
        tx.participant.count({ where: { roomId: room.id, status: "ACTIVE", acknowledgedAt: { not: null } } }),
        tx.participant.count({ where: { roomId: room.id, status: "ACTIVE", giftPlacedAt: { not: null } } }),
        tx.card.count({ where: { roomId: room.id } }),
      ]);
      view.progress = { total, acknowledged, giftsPlaced, cards };
    }

    return view;
  });
}
