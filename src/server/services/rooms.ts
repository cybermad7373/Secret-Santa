import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/client";
import type { Viewer } from "@/server/auth/current-user";
import { generateRoomCode } from "@/domain/room-code";
import { can, type Action, type Actor } from "@/domain/policy";
import {
  ROOM_LIMITS,
  cleanDisplayName,
  displayNameKey,
  joinBlock,
  publishErrors,
  suggestDisplayName,
  type FieldError,
  type JoinBlock,
} from "@/domain/room-rules";
import type { RoomInput } from "@/lib/room-form";
import { ServiceError } from "./errors";
import { applyTransition } from "./transitions";

/**
 * Room use cases for M1: create/edit a draft, publish, join (link, QR, code),
 * leave, remove. Each mutation authorizes with `policy.can` inside the
 * transaction that changes the data.
 */

type Tx = Prisma.TransactionClient;

async function actorFor(tx: Tx, roomId: string, viewer: Viewer | null): Promise<Actor> {
  if (!viewer) return { kind: "anonymous" };
  const [admin, seat] = await Promise.all([
    tx.roomAdmin.findUnique({
      where: { roomId_userId: { roomId, userId: viewer.id } },
      select: { role: true },
    }),
    tx.participant.findUnique({
      where: { roomId_userId: { roomId, userId: viewer.id } },
      select: { status: true },
    }),
  ]);
  return { kind: "user", admin: admin?.role ?? null, seat: seat?.status ?? null };
}

function authorize(actor: Actor, action: Action, room: { status: Prisma.RoomModel["status"] }): void {
  const d = can(actor, action, room);
  if (!d.ok) throw new ServiceError(d.code);
}

/** Row lock so concurrent joins/transitions on one room run one at a time. */
async function lockRoom(tx: Tx, roomId: string): Promise<void> {
  await tx.$queryRaw`SELECT 1 FROM rooms WHERE id = ${roomId}::uuid FOR UPDATE`;
}

function isUniqueViolation(e: unknown, ...fields: string[]): boolean {
  if (!(e instanceof Prisma.PrismaClientKnownRequestError) || e.code !== "P2002") return false;
  if (fields.length === 0) return true;
  const meta = JSON.stringify(e.meta ?? {});
  return fields.some((f) => meta.includes(f));
}

function roomData(input: RoomInput) {
  return {
    name: input.name,
    description: input.description,
    expectedCount: input.expectedCount,
    budgetMin: input.budgetMin,
    budgetMax: input.budgetMax,
    currency: input.currency,
    timezone: input.timezone,
    ...input.dates,
    location: input.location,
    allowedDomains: input.allowedDomains,
    adminParticipates: input.adminParticipates,
    assignmentMode: input.assignmentMode,
    scoringEnabled: input.scoringEnabled,
    archiveAfterDays: input.archiveAfterDays,
    archiveMode: input.archiveMode,
  };
}

/** Default display name for a user: their name, or the part of the email before "@". */
export function defaultDisplayName(viewer: Viewer): string {
  const base = cleanDisplayName(viewer.name || viewer.email.split("@")[0] || "Santa").replace(
    /[\p{Cc}\p{Cf}]/gu,
    "",
  );
  return base.slice(0, ROOM_LIMITS.displayName) || "Santa";
}

async function ensureAdminSeat(tx: Tx, roomId: string, viewer: Viewer): Promise<void> {
  const existing = await tx.participant.findUnique({
    where: { roomId_userId: { roomId, userId: viewer.id } },
  });
  if (existing) {
    if (existing.status !== "ACTIVE") {
      await tx.participant.update({
        where: { id: existing.id },
        data: { status: "ACTIVE", joinedAt: new Date() },
      });
    }
    return;
  }
  const taken = new Set(
    (await tx.participant.findMany({ where: { roomId }, select: { displayNameKey: true } })).map(
      (p) => p.displayNameKey,
    ),
  );
  let name = defaultDisplayName(viewer);
  if (taken.has(displayNameKey(name))) name = suggestDisplayName(name, taken, viewer.name);
  await tx.participant.create({
    data: { roomId, userId: viewer.id, displayName: name, displayNameKey: displayNameKey(name) },
  });
}

// ---------- Admin: create, edit, publish ----------

/** Any signed-in user can host a room; they become its owner. Returns the room code. */
export async function createRoom(viewer: Viewer, input: RoomInput): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode((n) => randomBytes(n));
    try {
      await prisma.$transaction(async (tx) => {
        const room = await tx.room.create({
          data: {
            ...roomData(input),
            code,
            joinToken: randomBytes(24).toString("base64url"),
            ownerId: viewer.id,
            admins: { create: { userId: viewer.id, role: "OWNER" } },
          },
          select: { id: true },
        });
        if (input.adminParticipates) await ensureAdminSeat(tx, room.id, viewer);
        await tx.auditLog.create({
          data: { roomId: room.id, actorId: viewer.id, action: "room.created", toStatus: "DRAFT" },
        });
      });
      return code;
    } catch (e) {
      // Only `code` and `join_token` are unique on a new room: draw again.
      if (isUniqueViolation(e)) continue;
      throw e;
    }
  }
  throw new ServiceError("CONFLICT", "Could not allocate a room code");
}

export async function updateRoom(viewer: Viewer, roomId: string, input: RoomInput): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockRoom(tx, roomId);
    const room = await tx.room.findUnique({ where: { id: roomId }, select: { id: true, status: true } });
    if (!room) throw new ServiceError("NOT_FOUND");
    authorize(await actorFor(tx, roomId, viewer), "room.update", room);

    await tx.room.update({ where: { id: roomId }, data: { ...roomData(input), version: { increment: 1 } } });
    if (input.adminParticipates) {
      await ensureAdminSeat(tx, roomId, viewer);
    } else {
      // DRAFT only: nobody else has joined and the seat holds no data yet.
      await tx.participant.deleteMany({ where: { roomId, userId: viewer.id } });
    }
    await tx.auditLog.create({ data: { roomId, actorId: viewer.id, action: "room.updated" } });
  });
}

export type PublishResult = { ok: true } | { ok: false; errors: FieldError[] };

/** DRAFT → OPEN: joining starts. */
export async function publishRoom(viewer: Viewer, roomId: string, now = new Date()): Promise<PublishResult> {
  return prisma.$transaction(async (tx) => {
    await lockRoom(tx, roomId);
    const room = await tx.room.findUnique({ where: { id: roomId } });
    if (!room) throw new ServiceError("NOT_FOUND");
    authorize(await actorFor(tx, roomId, viewer), "room.publish", room);

    const errors = publishErrors(room, now);
    if (errors.length) return { ok: false, errors };

    await applyTransition(tx, room, "OPEN", viewer.id, {
      publishedAt: now,
      nextDeadlineAt: room.joinDeadline,
    });
    return { ok: true };
  });
}

// ---------- Joining ----------

export type JoinOutcome =
  | { ok: true; code: string }
  | { ok: false; reason: "NAME_TAKEN"; suggestion: string }
  | { ok: false; reason: "NOT_FOUND" | "NOT_OPEN" | "REMOVED" | JoinBlock };

/** Join (or re-open your own seat in) a room by its link token. */
export async function joinRoom(
  viewer: Viewer,
  joinToken: string,
  desiredName: string,
  now = new Date(),
): Promise<JoinOutcome> {
  const found = await prisma.room.findUnique({ where: { joinToken }, select: { id: true } });
  if (!found) return { ok: false, reason: "NOT_FOUND" };

  try {
    return await prisma.$transaction(async (tx): Promise<JoinOutcome> => {
      await lockRoom(tx, found.id);
      const room = await tx.room.findUniqueOrThrow({ where: { id: found.id } });
      const actor = await actorFor(tx, room.id, viewer);
      if (actor.kind === "user" && actor.seat === "ACTIVE") return { ok: true, code: room.code };

      const decision = can(actor, "room.join", room);
      if (!decision.ok) return { ok: false, reason: decision.code === "FORBIDDEN" ? "REMOVED" : "NOT_OPEN" };

      const active = await tx.participant.count({ where: { roomId: room.id, status: "ACTIVE" } });
      const blocked = joinBlock(room, viewer.email, active, now);
      if (blocked) return { ok: false, reason: blocked };

      const name = cleanDisplayName(desiredName);
      const key = displayNameKey(name);
      const others = await tx.participant.findMany({
        where: { roomId: room.id, userId: { not: viewer.id } },
        select: { displayNameKey: true },
      });
      const taken = new Set(others.map((p) => p.displayNameKey));
      if (taken.has(key))
        return { ok: false, reason: "NAME_TAKEN", suggestion: suggestDisplayName(name, taken, viewer.name) };

      const seat = await tx.participant.upsert({
        where: { roomId_userId: { roomId: room.id, userId: viewer.id } },
        create: { roomId: room.id, userId: viewer.id, displayName: name, displayNameKey: key },
        update: { status: "ACTIVE", displayName: name, displayNameKey: key, joinedAt: now },
        select: { id: true },
      });
      if (actor.kind === "user" && actor.admin && !room.adminParticipates) {
        await tx.room.update({ where: { id: room.id }, data: { adminParticipates: true } });
      }
      await tx.auditLog.create({
        data: {
          roomId: room.id,
          actorId: viewer.id,
          action: "participant.joined",
          meta: { participantId: seat.id },
        },
      });
      return { ok: true, code: room.code };
    });
  } catch (e) {
    // Lost a race for the same display name.
    if (isUniqueViolation(e, "display_name_key", "displayNameKey")) {
      return {
        ok: false,
        reason: "NAME_TAKEN",
        suggestion: suggestDisplayName(desiredName, new Set([displayNameKey(desiredName)]), viewer.name),
      };
    }
    throw e;
  }
}

/** Resolves a typed room code to its join token. Callers rate-limit first. */
export async function joinTokenForCode(code: string): Promise<string | null> {
  const room = await prisma.room.findUnique({ where: { code }, select: { joinToken: true, status: true } });
  if (!room || room.status === "DRAFT") return null;
  return room.joinToken;
}

export async function leaveRoom(viewer: Viewer, roomId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockRoom(tx, roomId);
    const room = await tx.room.findUnique({ where: { id: roomId }, select: { id: true, status: true } });
    if (!room) throw new ServiceError("NOT_FOUND");
    const actor = await actorFor(tx, roomId, viewer);
    authorize(actor, "room.leave", room);

    const seat = await tx.participant.update({
      where: { roomId_userId: { roomId, userId: viewer.id } },
      data: { status: "LEFT" },
      select: { id: true },
    });
    if (actor.kind === "user" && actor.admin) {
      await tx.room.update({ where: { id: roomId }, data: { adminParticipates: false } });
    }
    await tx.auditLog.create({
      data: { roomId, actorId: viewer.id, action: "participant.left", meta: { participantId: seat.id } },
    });
  });
}

export async function removeParticipant(
  viewer: Viewer,
  roomId: string,
  participantId: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockRoom(tx, roomId);
    const room = await tx.room.findUnique({
      where: { id: roomId },
      select: { id: true, status: true, ownerId: true },
    });
    if (!room) throw new ServiceError("NOT_FOUND");
    authorize(await actorFor(tx, roomId, viewer), "participant.remove", room);

    const res = await tx.participant.updateMany({
      where: { id: participantId, roomId, status: "ACTIVE" },
      data: { status: "REMOVED" },
    });
    if (res.count !== 1) throw new ServiceError("NOT_FOUND");
    await tx.auditLog.create({
      data: { roomId, actorId: viewer.id, action: "participant.removed", meta: { participantId } },
    });
  });
}

// ---------- Reads ----------

export type MyRoom = {
  code: string;
  name: string;
  status: Prisma.RoomModel["status"];
  timezone: string;
  joinDeadline: Date | null;
  revealAt: Date | null;
  isAdmin: boolean;
  isParticipant: boolean;
  joined: number;
  expectedCount: number | null;
};

/** Rooms the user hosts or has an active seat in, newest first. */
export async function listMyRooms(viewer: Viewer): Promise<MyRoom[]> {
  const rooms = await prisma.room.findMany({
    where: {
      OR: [
        { admins: { some: { userId: viewer.id } } },
        { participants: { some: { userId: viewer.id, status: "ACTIVE" } } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      code: true,
      name: true,
      status: true,
      timezone: true,
      joinDeadline: true,
      revealAt: true,
      expectedCount: true,
      admins: { where: { userId: viewer.id }, select: { role: true } },
      participants: { where: { userId: viewer.id, status: "ACTIVE" }, select: { id: true } },
      _count: { select: { participants: { where: { status: "ACTIVE" } } } },
    },
  });
  return rooms.map((r) => ({
    code: r.code,
    name: r.name,
    status: r.status,
    timezone: r.timezone,
    joinDeadline: r.joinDeadline,
    revealAt: r.revealAt,
    isAdmin: r.admins.length > 0,
    isParticipant: r.participants.length > 0,
    joined: r._count.participants,
    expectedCount: r.expectedCount,
  }));
}

const PUBLIC_ROOM_FIELDS = {
  id: true,
  code: true,
  name: true,
  description: true,
  status: true,
  timezone: true,
  currency: true,
  budgetMin: true,
  budgetMax: true,
  location: true,
  expectedCount: true,
  joinDeadline: true,
  dropStart: true,
  dropEnd: true,
  collectionAt: true,
  guessOpenAt: true,
  revealAt: true,
  allowedDomains: true,
} as const satisfies Prisma.RoomSelect;

export type RoomSummary = Prisma.RoomGetPayload<{ select: typeof PUBLIC_ROOM_FIELDS }>;

export type RoomPage = {
  room: RoomSummary & {
    joinToken: string | null;
    adminParticipates: boolean;
    assignmentMode: string;
    scoringEnabled: boolean;
    archiveAfterDays: number;
    archiveMode: string;
  };
  actor: Actor & { kind: "user" };
  canManage: boolean;
  mySeat: { id: string; displayName: string } | null;
  activeCount: number;
  /** Admins only: display names of active participants. Never emails or anything secret. */
  roster: { id: string; displayName: string; joinedAt: Date; isMe: boolean }[] | null;
};

/** Everything the room page needs for this viewer, or null if they may not see the room. */
export async function getRoomPage(viewer: Viewer, code: string): Promise<RoomPage | null> {
  const room = await prisma.room.findUnique({
    where: { code },
    select: {
      ...PUBLIC_ROOM_FIELDS,
      joinToken: true,
      adminParticipates: true,
      assignmentMode: true,
      scoringEnabled: true,
      archiveAfterDays: true,
      archiveMode: true,
    },
  });
  if (!room) return null;
  const actor = await actorFor(prisma, room.id, viewer);
  if (actor.kind !== "user" || !can(actor, "room.view", room).ok) return null;
  const canManage = can(actor, "room.manage", room).ok;

  const [mySeat, activeCount, roster] = await Promise.all([
    prisma.participant.findFirst({
      where: { roomId: room.id, userId: viewer.id, status: "ACTIVE" },
      select: { id: true, displayName: true },
    }),
    prisma.participant.count({ where: { roomId: room.id, status: "ACTIVE" } }),
    canManage
      ? prisma.participant.findMany({
          where: { roomId: room.id, status: "ACTIVE" },
          orderBy: { joinedAt: "asc" },
          select: { id: true, displayName: true, joinedAt: true, userId: true },
        })
      : null,
  ]);

  return {
    room: { ...room, joinToken: canManage ? room.joinToken : null },
    actor,
    canManage,
    mySeat,
    activeCount,
    roster: roster?.map(({ userId, ...p }) => ({ ...p, isMe: userId === viewer.id })) ?? null,
  };
}

export type JoinPreview = {
  room: RoomSummary;
  activeCount: number;
  /** Viewer's seat status, if signed in and they have one. */
  seat: Prisma.ParticipantModel["status"] | null;
  isAdmin: boolean;
  /** Why the viewer cannot join right now, if known. */
  blocked: JoinBlock | "NOT_OPEN" | "REMOVED" | null;
  suggestedName: string | null;
};

/** Room preview for the join link / QR landing (API.md: GET /join/:token). */
export async function getJoinPreview(
  joinToken: string,
  viewer: Viewer | null,
  now = new Date(),
): Promise<JoinPreview | null> {
  const room = await prisma.room.findUnique({ where: { joinToken }, select: PUBLIC_ROOM_FIELDS });
  if (!room) return null;
  const actor = await actorFor(prisma, room.id, viewer);
  const activeCount = await prisma.participant.count({ where: { roomId: room.id, status: "ACTIVE" } });

  let blocked: JoinPreview["blocked"] = null;
  if (actor.kind === "user" && actor.seat !== "ACTIVE") {
    const d = can(actor, "room.join", room);
    if (!d.ok) blocked = d.code === "FORBIDDEN" ? "REMOVED" : "NOT_OPEN";
    else blocked = joinBlock(room, viewer!.email, activeCount, now);
  } else if (room.status !== "OPEN") {
    blocked = "NOT_OPEN";
  }

  return {
    room,
    activeCount,
    seat: actor.kind === "user" ? actor.seat : null,
    isAdmin: actor.kind === "user" && actor.admin !== null,
    blocked,
    suggestedName: viewer ? defaultDisplayName(viewer) : null,
  };
}
