import { describe, expect, it } from "vitest";
import { AREAS, type Area, findArea } from "../data/areas.js";
import { generateForecast } from "../lib/generator.js";
import { findAreasByChanceOfRain, maxChanceOfRain } from "../lib/search.js";
import { fromJst } from "../lib/time.js";

const now = fromJst(2026, 12, 1, 11, 30);

/** 予報 API の今日の値から最大降水確率を求める（期待値の計算用） */
const todayMax = (id: string, at: Date = now) =>
  maxChanceOfRain(generateForecast(findArea(id) as Area, at).forecasts[0]!.chanceOfRain);

describe("maxChanceOfRain", () => {
  it("過ぎた時間帯（--%）を除いた最大値", () => {
    expect(maxChanceOfRain({ T00_06: "--%", T06_12: "--%", T12_18: "20%", T18_24: "40%" })).toBe(40);
    expect(maxChanceOfRain({ T00_06: "90%", T06_12: "--%", T12_18: "0%", T18_24: "10%" })).toBe(90);
  });

  it("すべて --% なら null", () => {
    expect(maxChanceOfRain({ T00_06: "--%", T06_12: "--%", T12_18: "--%", T18_24: "--%" })).toBeNull();
  });
});

describe("findAreasByChanceOfRain", () => {
  it("条件なしなら全地点", () => {
    const r = findAreasByChanceOfRain({}, now);
    expect(r.date).toBe("2026-12-01");
    expect(r.count).toBe(AREAS.length);
    expect(r.areas).toHaveLength(AREAS.length);
  });

  it("返す地点はすべて範囲内、範囲外の地点は含まない", () => {
    const r = findAreasByChanceOfRain({ min: 30, max: 60 }, now);
    const ids = new Set(r.areas.map((a) => a.id));
    for (const area of AREAS) {
      const v = todayMax(area.id)!;
      expect(ids.has(area.id)).toBe(v >= 30 && v <= 60);
    }
    expect(r.count).toBe(r.areas.length);
  });

  it("min のみ・max のみ（境界値を含む）", () => {
    const high = findAreasByChanceOfRain({ min: 50 }, now);
    for (const a of high.areas) expect(todayMax(a.id)).toBeGreaterThanOrEqual(50);
    const low = findAreasByChanceOfRain({ max: 20 }, now);
    for (const a of low.areas) expect(todayMax(a.id)).toBeLessThanOrEqual(20);

    const anyArea = AREAS[0]!;
    const v = todayMax(anyArea.id)!;
    const exact = findAreasByChanceOfRain({ min: v, max: v }, now);
    expect(exact.areas.map((a) => a.id)).toContain(anyArea.id);
  });

  it("min と max で全地点が漏れなく分割される", () => {
    const low = findAreasByChanceOfRain({ max: 40 }, now).count;
    const high = findAreasByChanceOfRain({ min: 50 }, now).count;
    // 降水確率は 10% 刻みなので 41〜49 に該当する地点はない
    expect(low + high).toBe(AREAS.length);
  });

  it("地点情報のみを返す", () => {
    const r = findAreasByChanceOfRain({}, now);
    expect(r.areas.find((a) => a.id === "400040")).toEqual({
      id: "400040",
      city: "久留米",
      district: "筑後地方",
      prefecture: "福岡県",
      area: "九州",
    });
  });

  it("過ぎた時間帯は判定に使わない（17 時発表は T18_24 のみ）", () => {
    const evening = fromJst(2026, 12, 1, 18);
    const r = findAreasByChanceOfRain({ min: 0, max: 100 }, evening);
    expect(r.count).toBe(AREAS.length);
    for (const a of r.areas.slice(0, 10)) {
      const today = generateForecast(findArea(a.id) as Area, evening).forecasts[0]!;
      expect(todayMax(a.id, evening)).toBe(Number.parseInt(today.chanceOfRain.T18_24, 10));
    }
  });
});
