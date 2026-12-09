/**
 * Wall-clock times in a room's IANA time zone (SPEC §8: store UTC, display
 * in the room's zone). Uses only Intl, so it runs on server and client.
 */

const WALL_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isValidTimeZone(tz: string): boolean {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function wallParts(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return {
    y: get("year"),
    mo: get("month"),
    d: get("day"),
    h: get("hour"),
    mi: get("minute"),
    s: get("second"),
  };
}

/** Milliseconds the zone is ahead of UTC at `date`. */
function offsetAt(date: Date, tz: string): number {
  const p = wallParts(date, tz);
  return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(date.getTime() / 1000) * 1000;
}

/** "2026-12-20T18:30" in `tz` → the UTC instant, or null if either input is invalid. */
export function zonedToUtc(wall: string, tz: string): Date | null {
  const m = WALL_RE.exec(wall);
  if (!m || !isValidTimeZone(tz)) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  if (new Date(guess).getUTCDate() !== d) return null; // e.g. 31 February
  const first = guess - offsetAt(new Date(guess), tz);
  // Second pass corrects for a DST change between the guess and the answer.
  return new Date(guess - offsetAt(new Date(first), tz));
}

/** UTC instant → "YYYY-MM-DDTHH:mm" in `tz`, the value format of <input type="datetime-local">. */
export function utcToZonedInput(date: Date, tz: string): string {
  const p = wallParts(date, tz);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`;
}

/** Human-readable date and time in the room's zone, e.g. "Sat, 20 Dec, 18:30". */
export function formatInZone(date: Date, tz: string, withZone = false): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    ...(withZone ? { timeZoneName: "short" } : {}),
  }).format(date);
}
