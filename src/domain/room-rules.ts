/**
 * Room configuration and joining rules (SPEC §2, §3.2, §3.3). Pure functions.
 */

export const ROOM_LIMITS = {
  name: 80,
  description: 500,
  location: 200,
  displayName: 40,
  minParticipants: 3,
  maxParticipants: 200,
} as const;

export type RoomDates = {
  joinDeadline: Date | null;
  dropStart: Date | null;
  dropEnd: Date | null;
  collectionAt: Date | null;
  guessOpenAt: Date | null;
  revealAt: Date | null;
};

export type DateField = keyof RoomDates;

export const DATE_FIELDS: readonly DateField[] = [
  "joinDeadline",
  "dropStart",
  "dropEnd",
  "collectionAt",
  "guessOpenAt",
  "revealAt",
];

export const DATE_LABELS: Record<DateField, string> = {
  joinDeadline: "Join deadline",
  dropStart: "Gift drop opens",
  dropEnd: "Gift drop closes",
  collectionAt: "Collection",
  guessOpenAt: "Guessing opens",
  revealAt: "Reveal",
};

export type FieldError = { field: DateField; message: string };

// join_deadline < drop_start < drop_end ≤ collection_at ≤ guess_open_at < reveal_at
const ORDER: { after: DateField; field: DateField; strict: boolean }[] = [
  { after: "joinDeadline", field: "dropStart", strict: true },
  { after: "dropStart", field: "dropEnd", strict: true },
  { after: "dropEnd", field: "collectionAt", strict: false },
  { after: "collectionAt", field: "guessOpenAt", strict: false },
  { after: "guessOpenAt", field: "revealAt", strict: true },
];

export function dateOrderErrors(d: RoomDates): FieldError[] {
  const errors: FieldError[] = [];
  for (const f of DATE_FIELDS)
    if (!d[f]) errors.push({ field: f, message: `${DATE_LABELS[f]} is required.` });
  if (errors.length) return errors;

  for (const { after, field, strict } of ORDER) {
    const a = d[after]!.getTime();
    const b = d[field]!.getTime();
    if (strict ? b <= a : b < a) {
      errors.push({
        field,
        message: `${DATE_LABELS[field]} must be ${strict ? "after" : "on or after"} ${DATE_LABELS[after].toLowerCase()}.`,
      });
    }
  }
  return errors;
}

/** Checks a draft before DRAFT → OPEN: ordered dates, all in the future. */
export function publishErrors(d: RoomDates, now: Date): FieldError[] {
  const errors = dateOrderErrors(d);
  if (errors.length) return errors;
  for (const f of DATE_FIELDS) {
    if (d[f]!.getTime() <= now.getTime())
      errors.push({ field: f, message: `${DATE_LABELS[f]} is in the past.` });
  }
  return errors;
}

const DOMAIN_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/** Parses a free-text list of email domains ("@corp.com, team.io"). */
export function parseDomainList(text: string): { domains: string[]; invalid: string[] } {
  const domains: string[] = [];
  const invalid: string[] = [];
  for (const raw of text.split(/[\s,;]+/)) {
    const d = raw.trim().toLowerCase().replace(/^@/, "");
    if (!d) continue;
    if (!DOMAIN_RE.test(d)) invalid.push(raw.trim());
    else if (!domains.includes(d)) domains.push(d);
  }
  return { domains, invalid };
}

export function emailDomainAllowed(email: string, allowedDomains: readonly string[]): boolean {
  if (allowedDomains.length === 0) return true;
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return allowedDomains.includes(domain);
}

export type JoinBlock = "DEADLINE_PASSED" | "DOMAIN_NOT_ALLOWED" | "FULL";

/** Why a signed-in user cannot join an OPEN room right now, or null if they can. */
export function joinBlock(
  room: { joinDeadline: Date | null; allowedDomains: readonly string[] },
  email: string,
  activeCount: number,
  now: Date,
): JoinBlock | null {
  if (room.joinDeadline && now.getTime() >= room.joinDeadline.getTime()) return "DEADLINE_PASSED";
  if (!emailDomainAllowed(email, room.allowedDomains)) return "DOMAIN_NOT_ALLOWED";
  if (activeCount >= ROOM_LIMITS.maxParticipants) return "FULL";
  return null;
}

/** Collapses whitespace; the stored display name. */
export function cleanDisplayName(name: string): string {
  return name.normalize("NFKC").trim().replace(/\s+/g, " ");
}

/** Case-insensitive uniqueness key for display names within a room. */
export function displayNameKey(name: string): string {
  return cleanDisplayName(name).toLowerCase();
}

/**
 * A free variant of `desired` when it clashes: first "Name S." from the
 * user's full name, then "Name 2", "Name 3"…
 */
export function suggestDisplayName(
  desired: string,
  takenKeys: ReadonlySet<string>,
  fullName?: string | null,
): string {
  const base = cleanDisplayName(desired);
  const fit = (suffix: string) =>
    `${base.slice(0, ROOM_LIMITS.displayName - suffix.length).trimEnd()}${suffix}`;

  const words = fullName ? cleanDisplayName(fullName).split(" ") : [];
  if (words.length > 1) {
    const initial = words[words.length - 1][0]?.toUpperCase();
    if (initial) {
      const candidate = fit(` ${initial}.`);
      if (!takenKeys.has(displayNameKey(candidate))) return candidate;
    }
  }
  for (let n = 2; ; n++) {
    const candidate = fit(` ${n}`);
    if (!takenKeys.has(displayNameKey(candidate))) return candidate;
  }
}
