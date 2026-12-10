import { randomInt } from "node:crypto";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { drawNames, MIN_PARTICIPANTS } from "./assignment";

const cryptoRandom = (n: number) => randomInt(n);

function ids(n: number): string[] {
  return Array.from({ length: n }, (_, i) => `p${i}`);
}

describe("drawNames (SPEC §4)", () => {
  it("refuses fewer than 3 people", () => {
    expect(() => drawNames(ids(2), cryptoRandom)).toThrow();
    expect(MIN_PARTICIPANTS).toBe(3);
  });

  it("rejects duplicate ids", () => {
    expect(() => drawNames(["a", "b", "a"], cryptoRandom)).toThrow();
  });

  it("is a permutation with no self-match, for any group size", () => {
    fc.assert(
      fc.property(fc.integer({ min: 3, max: 60 }), (n) => {
        const people = ids(n);
        const pairs = drawNames(people, cryptoRandom);
        expect(pairs).toHaveLength(n);
        expect(new Set(pairs.map((p) => p.giver))).toEqual(new Set(people));
        expect(new Set(pairs.map((p) => p.receiver))).toEqual(new Set(people));
        for (const p of pairs) expect(p.giver).not.toBe(p.receiver);
      }),
      { numRuns: 300 },
    );
  });

  it("still returns a valid draw when the random source is adversarial", () => {
    // Always 0: the shuffle never produces a derangement, so the fallback must kick in.
    const pairs = drawNames(ids(5), () => 0);
    for (const p of pairs) expect(p.giver).not.toBe(p.receiver);
    expect(new Set(pairs.map((p) => p.receiver)).size).toBe(5);
  });

  it("is roughly uniform over derangements of 4 people", () => {
    // 4 people have 9 derangements; each should appear about 1/9 of the time.
    const counts = new Map<string, number>();
    const runs = 18_000;
    for (let i = 0; i < runs; i++) {
      const key = drawNames(ids(4), cryptoRandom)
        .sort((a, b) => a.giver.localeCompare(b.giver))
        .map((p) => p.receiver)
        .join(",");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(9);
    for (const c of counts.values()) {
      expect(c).toBeGreaterThan((runs / 9) * 0.85);
      expect(c).toBeLessThan((runs / 9) * 1.15);
    }
  });
});
