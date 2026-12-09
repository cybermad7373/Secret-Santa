import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { canTransition, transitionAction, type RoomStatus } from "@/domain/lifecycle";
import { ServiceError } from "./errors";

type Tx = Prisma.TransactionClient;

/**
 * Applies a lifecycle transition inside the caller's transaction (CLAUDE.md:
 * phase changes go through lifecycle and are audited in the same transaction).
 * The status + version guard makes a concurrent second transition a no-op
 * conflict instead of a double move.
 */
export async function applyTransition(
  tx: Tx,
  room: { id: string; status: RoomStatus; version: number },
  to: RoomStatus,
  actorId: string | null,
  extra: Omit<Prisma.RoomUpdateManyMutationInput, "status" | "version"> = {},
): Promise<void> {
  if (!canTransition(room.status, to)) throw new ServiceError("NOT_ALLOWED_IN_PHASE");
  const res = await tx.room.updateMany({
    where: { id: room.id, status: room.status, version: room.version },
    data: { ...extra, status: to, version: { increment: 1 } },
  });
  if (res.count !== 1) throw new ServiceError("CONFLICT");
  await tx.auditLog.create({
    data: {
      roomId: room.id,
      actorId,
      action: transitionAction(room.status, to),
      fromStatus: room.status,
      toStatus: to,
    },
  });
}
