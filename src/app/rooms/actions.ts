"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/server/auth/current-user";
import { clientIp, hitAll, LIMITS } from "@/server/rate-limit";
import { ServiceError } from "@/server/services/errors";
import {
  createRoom,
  joinRoom,
  joinTokenForCode,
  leaveRoom,
  publishRoom,
  removeParticipant,
  updateRoom,
} from "@/server/services/rooms";
import { parseRoomForm } from "@/lib/room-form";
import { normalizeRoomCode } from "@/domain/room-code";
import { ROOM_LIMITS } from "@/domain/room-rules";

/**
 * Thin server actions: parse with Zod, read the session, call a service.
 * Services do the policy and phase checks.
 */

export type FormState = {
  errors?: Record<string, string>;
  message?: string;
  /** Submitted values, echoed back so a failed submit keeps what was typed. */
  values?: Record<string, string>;
};

const uuid = z.uuid();

function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

function messageFor(e: unknown): string {
  if (e instanceof ServiceError) {
    switch (e.code) {
      case "NOT_ALLOWED_IN_PHASE":
        return "That can't be done at this stage of the room.";
      case "CONFLICT":
        return "Someone else changed this room at the same moment. Please try again.";
      case "FORBIDDEN":
      case "NOT_FOUND":
        return "You don't have access to that.";
      default:
        return "Something went wrong. Please try again.";
    }
  }
  throw e;
}

export async function createRoomAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireUser("/rooms/new");
  const values = formValues(formData);
  const parsed = parseRoomForm(values, new Date());
  if (!parsed.ok) return { errors: parsed.errors, values };

  let code: string;
  try {
    code = await createRoom(viewer, parsed.data);
  } catch (e) {
    return { message: messageFor(e), values };
  }
  redirect(`/r/${code}`);
}

export async function updateRoomAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const roomId = uuid.safeParse(values.roomId);
  const code = normalizeRoomCode(values.roomCode ?? "");
  if (!roomId.success || !code) return { message: "That room doesn't exist." };
  const viewer = await requireUser(`/r/${code}/edit`);

  const parsed = parseRoomForm(values, new Date());
  if (!parsed.ok) return { errors: parsed.errors, values };
  try {
    await updateRoom(viewer, roomId.data, parsed.data);
  } catch (e) {
    return { message: messageFor(e), values };
  }
  redirect(`/r/${code}`);
}

export async function publishRoomAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const roomId = uuid.safeParse(formData.get("roomId"));
  const code = normalizeRoomCode(String(formData.get("roomCode") ?? ""));
  if (!roomId.success || !code) return { message: "That room doesn't exist." };
  const viewer = await requireUser(`/r/${code}`);

  try {
    const res = await publishRoom(viewer, roomId.data);
    if (!res.ok) {
      return {
        message: "Fix these before opening the room:",
        errors: Object.fromEntries(res.errors.map((e) => [e.field, e.message])),
      };
    }
  } catch (e) {
    return { message: messageFor(e) };
  }
  redirect(`/r/${code}?published=1`);
}

const displayName = z
  .string()
  .transform((v) => v.normalize("NFKC").trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(1, "Enter the name others will see.")
      .max(ROOM_LIMITS.displayName, `Use at most ${ROOM_LIMITS.displayName} characters.`)
      .regex(/^[^\p{Cc}\p{Cf}]+$/u, "That name contains characters we can't use."),
  );

const JOIN_MESSAGES: Record<string, string> = {
  NOT_FOUND: "This invite link doesn't work. Ask the organizer for a new one.",
  NOT_OPEN: "This room isn't taking new people right now.",
  REMOVED: "The organizer removed you from this room. Ask them if this was a mistake.",
  DEADLINE_PASSED: "The join deadline has passed.",
  DOMAIN_NOT_ALLOWED: "This room is limited to certain email domains, and yours isn't one of them.",
  FULL: "This room is full.",
};

export async function joinRoomAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = z.string().min(16).max(100).safeParse(formData.get("token"));
  if (!token.success) return { message: JOIN_MESSAGES.NOT_FOUND };
  const viewer = await requireUser(`/join/${token.data}`);

  const values = formValues(formData);
  const name = displayName.safeParse(formData.get("displayName") ?? "");
  if (!name.success) return { errors: { displayName: name.error.issues[0].message }, values };

  const res = await joinRoom(viewer, token.data, name.data);
  if (res.ok) redirect(`/r/${res.code}?joined=1`);
  if (res.reason === "NAME_TAKEN") {
    return {
      errors: { displayName: `Someone here already uses that name. How about "${res.suggestion}"?` },
      values: { ...values, displayName: res.suggestion },
    };
  }
  return { message: JOIN_MESSAGES[res.reason], values };
}

export async function joinByCodeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await requireUser("/join");
  const raw = String(formData.get("code") ?? "");
  const values = { code: raw };

  if (
    !(await hitAll([
      [LIMITS.joinByCodePerUser, viewer.id],
      [LIMITS.joinByCodePerIp, await clientIp()],
    ]))
  ) {
    return { errors: { code: "Too many tries. Wait a while and try again." }, values };
  }

  const code = normalizeRoomCode(raw);
  const token = code ? await joinTokenForCode(code) : null;
  if (!token) return { errors: { code: "No open room has that code. Check it and try again." }, values };
  redirect(`/join/${token}`);
}

export async function leaveRoomAction(formData: FormData): Promise<void> {
  const roomId = uuid.safeParse(formData.get("roomId"));
  if (!roomId.success) redirect("/");
  const viewer = await requireUser("/");
  try {
    await leaveRoom(viewer, roomId.data);
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
  }
  redirect("/");
}

export async function removeParticipantAction(formData: FormData): Promise<void> {
  const roomId = uuid.safeParse(formData.get("roomId"));
  const participantId = uuid.safeParse(formData.get("participantId"));
  const code = normalizeRoomCode(String(formData.get("roomCode") ?? ""));
  if (!roomId.success || !participantId.success || !code) redirect("/");
  const viewer = await requireUser(`/r/${code}`);
  try {
    await removeParticipant(viewer, roomId.data, participantId.data);
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
  }
  redirect(`/r/${code}`);
}
