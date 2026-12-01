import { describe, expect, it } from "vitest";
import { createRng, hashString } from "../lib/random.js";

describe("random", () => {
  it("同じシードなら同じ乱数列になる", () => {
    const a = createRng("400040:2026-12-01");
    const b = createRng("400040:2026-12-01");
    expect(Array.from({ length: 10 }, () => a.next())).toEqual(Array.from({ length: 10 }, () => b.next()));
  });

  it("異なるシードなら異なる乱数列になる", () => {
    const a = createRng("400040:2026-12-01");
    const b = createRng("400040:2026-12-02");
    expect(Array.from({ length: 5 }, () => a.next())).not.toEqual(Array.from({ length: 5 }, () => b.next()));
  });

  it("next は [0,1)、int は [min,max] に収まる", () => {
    const rng = createRng("range");
    for (let i = 0; i < 1000; i++) {
      const n = rng.next();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
      const k = rng.int(-3, 3);
      expect(k).toBeGreaterThanOrEqual(-3);
      expect(k).toBeLessThanOrEqual(3);
    }
  });

  it("weighted は重み 0 の要素を選ばない", () => {
    const rng = createRng("weighted");
    const items = [{ v: "a", weight: 0 }, { v: "b", weight: 1 }];
    for (let i = 0; i < 100; i++) expect(rng.weighted(items).v).toBe("b");
  });

  it("空配列の pick / weighted は例外", () => {
    const rng = createRng("empty");
    expect(() => rng.pick([])).toThrow();
    expect(() => rng.weighted([])).toThrow();
  });

  it("hashString は 32bit 符号なし整数", () => {
    const h = hashString("abc");
    expect(Number.isInteger(h)).toBe(true);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(2 ** 32);
  });
});
