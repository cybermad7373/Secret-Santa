/**
 * Room configuration and joining rules (SPEC §2, §3.2, §3.3). Pure functions.
 */

export const ROOM_LIMITS = {
  name: 80,
  description: 500,
  location: 200,
  displayName: 40,
  cardDescription: 300,
  cardMessage: 1000,
  minParticipants: 3,
  maxParticipants: 200,
} as const;

export type JoinBlock = "FULL";

/** Why a signed-in user cannot join an OPEN room right now, or null if they can. */
export function joinBlock(activeCount: number): JoinBlock | null {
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
