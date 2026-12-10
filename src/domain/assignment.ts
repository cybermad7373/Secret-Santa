/**
 * Drawing names (SPEC §4). Pure: the caller passes a CSPRNG.
 *
 * Every person gives exactly once and receives exactly once, and nobody draws
 * themselves. The draw is a uniform random derangement: shuffle, and reject
 * any shuffle that leaves someone with their own name (about 37% of shuffles
 * are accepted, so this ends almost at once). If the random source somehow
 * never yields one, a single-cycle shuffle (Sattolo) is used, which is always
 * valid.
 */

export const MIN_PARTICIPANTS = 3;

export type Pair = { giver: string; receiver: string };

/** Uniform integer in [0, n). */
export type RandomInt = (n: number) => number;

const MAX_TRIES = 10_000;

function shuffle<T>(items: readonly T[], random: RandomInt): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Sattolo's algorithm: a uniformly random single cycle, so never a fixed point. */
function sattolo<T>(items: readonly T[], random: RandomInt): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = random(i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function drawNames(people: readonly string[], random: RandomInt): Pair[] {
  if (people.length < MIN_PARTICIPANTS) {
    throw new Error(`Need at least ${MIN_PARTICIPANTS} people to draw names`);
  }
  if (new Set(people).size !== people.length) throw new Error("Duplicate participant ids");

  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const receivers = shuffle(people, random);
    if (receivers.every((r, i) => r !== people[i])) {
      return people.map((giver, i) => ({ giver, receiver: receivers[i] }));
    }
  }
  const receivers = sattolo(people, random);
  return people.map((giver, i) => ({ giver, receiver: receivers[i] }));
}
