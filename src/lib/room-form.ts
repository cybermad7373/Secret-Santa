import { z } from "zod";
import {
  DATE_FIELDS,
  ROOM_LIMITS,
  parseDomainList,
  publishErrors,
  type RoomDates,
} from "@/domain/room-rules";
import { isValidTimeZone, zonedToUtc } from "./zoned-time";

/**
 * Parses the create/edit room form (SPEC §3.2). Dates arrive as
 * datetime-local wall times in the room's time zone and leave as UTC.
 */

export type RoomInput = {
  name: string;
  description: string | null;
  expectedCount: number | null;
  /** Decimal strings, so no float rounding before Prisma's Decimal. */
  budgetMin: string | null;
  budgetMax: string | null;
  currency: string;
  timezone: string;
  dates: RoomDates;
  location: string | null;
  allowedDomains: string[];
  adminParticipates: boolean;
  assignmentMode: "RANDOM" | "RING";
  scoringEnabled: boolean;
  archiveAfterDays: number;
  archiveMode: "KEEP_PUBLIC" | "DELETE_ALL";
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

const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true");

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give the room a name.")
    .max(ROOM_LIMITS.name, "Keep it under 80 characters."),
  description: optionalText(ROOM_LIMITS.description),
  expectedCount: z
    .string()
    .trim()
    .refine((s) => s === "" || (/^\d+$/.test(s) && +s >= 3 && +s <= ROOM_LIMITS.maxParticipants), {
      message: `Between 3 and ${ROOM_LIMITS.maxParticipants}.`,
    })
    .transform((s) => (s ? Number(s) : null)),
  budgetMin: money,
  budgetMax: money,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code like USD or INR."),
  timezone: z.string().trim().refine(isValidTimeZone, "Pick a time zone from the list."),
  location: optionalText(ROOM_LIMITS.location),
  allowedDomains: z.string().default(""),
  adminParticipates: checkbox,
  assignmentMode: z.enum(["RANDOM", "RING"]),
  scoringEnabled: checkbox,
  archiveAfterDays: z.coerce
    .number({ error: "Enter a number of days." })
    .int()
    .min(1, "At least 1 day.")
    .max(365, "At most 365 days."),
  archiveMode: z.enum(["KEEP_PUBLIC", "DELETE_ALL"]),
});

export function parseRoomForm(raw: Record<string, string | undefined>, now: Date): RoomFormResult {
  const errors: Record<string, string> = {};
  const parsed = schema.safeParse({
    ...raw,
    description: raw.description ?? "",
    expectedCount: raw.expectedCount ?? "",
    budgetMin: raw.budgetMin ?? "",
    budgetMax: raw.budgetMax ?? "",
    location: raw.location ?? "",
  });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      errors[key] ??= issue.message;
    }
  }

  const timezone = parsed.success ? parsed.data.timezone : (raw.timezone ?? "");
  const dates = Object.fromEntries(DATE_FIELDS.map((f) => [f, null])) as RoomDates;
  for (const f of DATE_FIELDS) {
    const wall = raw[f]?.trim() ?? "";
    if (!wall) continue;
    const utc = isValidTimeZone(timezone) ? zonedToUtc(wall, timezone) : null;
    if (utc) dates[f] = utc;
    else if (isValidTimeZone(timezone)) errors[f] = "Enter a valid date and time.";
  }
  if (isValidTimeZone(timezone)) {
    for (const e of publishErrors(dates, now)) errors[e.field] ??= e.message;
  }

  const { domains, invalid } = parseDomainList(raw.allowedDomains ?? "");
  if (invalid.length) errors.allowedDomains = `Not a valid domain: ${invalid.join(", ")}`;

  const min = money.safeParse(raw.budgetMin ?? "");
  const max = money.safeParse(raw.budgetMax ?? "");
  if (min.success && max.success && min.data !== null && max.data !== null && +min.data > +max.data) {
    errors.budgetMax ??= "Maximum must be at least the minimum.";
  }

  if (!parsed.success || Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { ...parsed.data, dates, allowedDomains: domains } };
}
