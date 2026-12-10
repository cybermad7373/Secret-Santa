import { z } from "zod";
import { ROOM_LIMITS } from "@/domain/room-rules";

/**
 * Parses the create/edit room form (SPEC §3.2). There are no dates: the host
 * moves the room forward by hand, one step at a time.
 */

export type RoomInput = {
  name: string;
  description: string | null;
  /** Decimal strings, so no float rounding before Prisma's Decimal. */
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  location: string | null;
  adminParticipates: boolean;
};

export type RoomFormResult = { ok: true; data: RoomInput } | { ok: false; errors: Record<string, string> };

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .transform((s) => s || null);

const money = z
  .string()
  .trim()
  .refine((s) => s === "" || /^\d{1,8}(\.\d{1,2})?$/.test(s), "Enter an amount like 20 or 19.99.")
  .transform((s) => s || null);

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give the room a name.")
    .max(ROOM_LIMITS.name, `Keep it under ${ROOM_LIMITS.name} characters.`),
  description: optionalText(ROOM_LIMITS.description),
  budgetMin: money,
  budgetMax: money,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code like USD or INR."),
  location: optionalText(ROOM_LIMITS.location),
  adminParticipates: z
    .string()
    .optional()
    .transform((v) => v === "on" || v === "true"),
});

export function parseRoomForm(raw: Record<string, string | undefined>): RoomFormResult {
  const errors: Record<string, string> = {};
  const parsed = schema.safeParse({
    name: raw.name ?? "",
    description: raw.description ?? "",
    budgetMin: raw.budgetMin ?? "",
    budgetMax: raw.budgetMax ?? "",
    currency: raw.currency ?? "",
    location: raw.location ?? "",
    adminParticipates: raw.adminParticipates,
  });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  }
  if (parsed.success) {
    const { budgetMin, budgetMax } = parsed.data;
    if (budgetMin !== null && budgetMax !== null && +budgetMin > +budgetMax) {
      errors.budgetMax = "Maximum must be at least the minimum.";
    }
  }
  if (!parsed.success || Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: parsed.data };
}
