/** シード付き擬似乱数生成器 */
export interface Rng {
  /** [0, 1) の乱数 */
  next(): number;
  /** [min, max] の整数 */
  int(min: number, max: number): number;
  /** 配列から 1 要素を選ぶ */
  pick<T>(items: readonly T[]): T;
  /** weight に比例した確率で 1 要素を選ぶ */
  weighted<T extends { weight: number }>(items: readonly T[]): T;
}

/** 文字列を 32bit 整数にハッシュする（FNV-1a） */
export function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** 文字列シードから決定的な乱数列を作る（mulberry32） */
export function createRng(seed: string): Rng {
  let state = hashString(seed);
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number): number => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    pick: (items) => {
      if (items.length === 0) throw new Error("pick from empty array");
      return items[int(0, items.length - 1)]!;
    },
    weighted: (items) => {
      const total = items.reduce((s, i) => s + i.weight, 0);
      let r = next() * total;
      for (const item of items) {
        r -= item.weight;
        if (r < 0) return item;
      }
      const last = items[items.length - 1];
      if (!last) throw new Error("weighted pick from empty array");
      return last;
    },
  };
}
