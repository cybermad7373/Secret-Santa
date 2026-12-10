import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import type { Pair } from "@/domain/assignment";
import { masterKey } from "@/server/crypto/master-key";
import {
  blindIndex,
  decryptField,
  encryptField,
  newWrappedRoomKey,
  unwrapRoomKey,
  type FieldRef,
} from "@/server/crypto/room-crypto";

/**
 * The only module that encrypts or decrypts room secrets (CLAUDE.md). Every
 * read returns one caller's slice: "my receiver" or "the card I wrote". The
 * one exception, `revealedPairs`, is for the reveal and must only be called
 * after `policy.can(…, "reveal.view", …)` has passed.
 *
 * Callers hold the room row lock (SELECT … FOR UPDATE) in the same transaction.
 */

type Tx = Prisma.TransactionClient;

const bytes = (b: Buffer) => new Uint8Array(b);

async function existingRoomKey(tx: Tx, roomId: string): Promise<Buffer | null> {
  const room = await tx.room.findUnique({ where: { id: roomId }, select: { wrappedRoomKey: true } });
  if (!room?.wrappedRoomKey) return null;
  return unwrapRoomKey(masterKey(), room.wrappedRoomKey, roomId);
}

/** The room key, created on first use. */
async function roomKey(tx: Tx, roomId: string): Promise<Buffer> {
  const key = await existingRoomKey(tx, roomId);
  if (key) return key;
  // Only fills an empty slot, so two racing writers end up with the same key.
  await tx.room.updateMany({
    where: { id: roomId, wrappedRoomKey: null },
    data: { wrappedRoomKey: bytes(newWrappedRoomKey(masterKey(), roomId)), keyVersion: 1 },
  });
  return (await existingRoomKey(tx, roomId))!;
}

const ref = (roomId: string, table: string, column: string, rowId: string): FieldRef => ({
  roomId,
  table,
  column,
  rowId,
});

// ---------- Assignment ----------

/** Stores a fresh draw. Any earlier draw for the room is replaced. */
export async function saveAssignments(tx: Tx, roomId: string, pairs: readonly Pair[]): Promise<void> {
  const key = await roomKey(tx, roomId);
  await tx.assignment.deleteMany({ where: { roomId } });
  await tx.assignment.createMany({
    data: pairs.map((p) => ({
      roomId,
      giverId: p.giver,
      receiverEnc: bytes(encryptField(key, ref(roomId, "assignments", "receiver_enc", p.giver), p.receiver)),
      receiverBidx: bytes(blindIndex(key, p.receiver)),
    })),
  });
}

/** Who this giver gives to. Only ever called with the caller's own seat. */
export async function receiverOf(tx: Tx, roomId: string, giverId: string): Promise<string | null> {
  const row = await tx.assignment.findFirst({ where: { roomId, giverId }, select: { receiverEnc: true } });
  if (!row) return null;
  const key = await roomKey(tx, roomId);
  return decryptField(key, ref(roomId, "assignments", "receiver_enc", giverId), row.receiverEnc);
}

/** Who gives to this receiver. Only after the reveal, and only for the caller's own seat. */
export async function giverOf(tx: Tx, roomId: string, receiverId: string): Promise<string | null> {
  const key = await existingRoomKey(tx, roomId);
  if (!key) return null;
  const row = await tx.assignment.findFirst({
    where: { roomId, receiverBidx: bytes(blindIndex(key, receiverId)) },
    select: { giverId: true },
  });
  return row?.giverId ?? null;
}

/** The whole draw. Reveal only: the caller must have checked `reveal.view`. */
export async function revealedPairs(tx: Tx, roomId: string): Promise<Pair[]> {
  const rows = await tx.assignment.findMany({
    where: { roomId },
    select: { giverId: true, receiverEnc: true },
  });
  if (rows.length === 0) return [];
  const key = await roomKey(tx, roomId);
  return rows.map((r) => ({
    giver: r.giverId,
    receiver: decryptField(key, ref(roomId, "assignments", "receiver_enc", r.giverId), r.receiverEnc),
  }));
}

// ---------- Card ----------

export type CardContent = { description: string | null; message: string | null };

/**
 * Saves both fields of the caller's card. Empty text clears that field; a card
 * with no text at all is deleted. Both columns are encrypted under the room
 * key with their own column in the associated data.
 */
export async function saveCard(
  tx: Tx,
  roomId: string,
  giverId: string,
  content: { description: string; message: string },
): Promise<void> {
  if (!content.description && !content.message) {
    await tx.card.deleteMany({ where: { roomId, giverId } });
    return;
  }
  const key = await roomKey(tx, roomId);
  const descriptionEnc = content.description
    ? bytes(encryptField(key, ref(roomId, "cards", "description_enc", giverId), content.description))
    : null;
  const messageEnc = content.message
    ? bytes(encryptField(key, ref(roomId, "cards", "message_enc", giverId), content.message))
    : null;
  await tx.card.upsert({
    where: { giverId },
    create: { roomId, giverId, descriptionEnc, messageEnc },
    update: { descriptionEnc, messageEnc },
  });
}

/**
 * The card a giver wrote: for the giver themself, or for their receiver after
 * the reveal. Callers must only ask for the caller's own card or their Santa's.
 */
export async function readCard(tx: Tx, roomId: string, giverId: string): Promise<CardContent | null> {
  const row = await tx.card.findFirst({
    where: { roomId, giverId },
    select: { descriptionEnc: true, messageEnc: true },
  });
  if (!row) return null;
  const key = await roomKey(tx, roomId);
  return {
    description: row.descriptionEnc
      ? decryptField(key, ref(roomId, "cards", "description_enc", giverId), row.descriptionEnc)
      : null,
    message: row.messageEnc
      ? decryptField(key, ref(roomId, "cards", "message_enc", giverId), row.messageEnc)
      : null,
  };
}

/**
 * The descriptions every Santa wrote about their receiver, keyed by giver.
 * Reveal only: the caller must have checked `reveal.view`. Messages are never
 * loaded here — they belong to each receiver alone.
 */
export async function revealedDescriptions(tx: Tx, roomId: string): Promise<Map<string, string>> {
  const rows = await tx.card.findMany({
    where: { roomId, descriptionEnc: { not: null } },
    select: { giverId: true, descriptionEnc: true },
  });
  if (rows.length === 0) return new Map();
  const key = await roomKey(tx, roomId);
  const out = new Map<string, string>();
  for (const row of rows) {
    if (!row.descriptionEnc) continue;
    out.set(
      row.giverId,
      decryptField(key, ref(roomId, "cards", "description_enc", row.giverId), row.descriptionEnc),
    );
  }
  return out;
}

// ---------- Retention ----------

/** Cancel: delete every secret and destroy the room key so backups cannot be read either. */
export async function shredRoom(tx: Tx, roomId: string): Promise<void> {
  await tx.assignment.deleteMany({ where: { roomId } });
  await tx.card.deleteMany({ where: { roomId } });
  await tx.room.update({ where: { id: roomId }, data: { wrappedRoomKey: null, keyVersion: null } });
}
