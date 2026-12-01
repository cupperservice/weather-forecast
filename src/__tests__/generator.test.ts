import { describe, expect, it } from "vitest";
import { AREAS, findArea, type Area } from "../data/areas.js";
import { SNOW_MAX_TEMP, weatherCandidates } from "../data/weathers.js";
import { generateDayWeather, generateForecast, getPublishTime } from "../lib/generator.js";
import { addDays, formatIso, fromJst } from "../lib/time.js";

const kurume = findArea("400040") as Area;
const utsunomiya = findArea("090010") as Area;
const at = (month: number, day: number, hour: number, minute = 0) => fromJst(2026, month, day, hour, minute);

describe("getPublishTime", () => {
  it.each([
    [4, 59, "2026-11-30T17:00:00+09:00"],
    [5, 0, "2026-12-01T05:00:00+09:00"],
    [10, 59, "2026-12-01T05:00:00+09:00"],
    [11, 30, "2026-12-01T11:00:00+09:00"],
    [17, 0, "2026-12-01T17:00:00+09:00"],
    [23, 59, "2026-12-01T17:00:00+09:00"],
  ])("JST %i:%i → %s", (h, m, expected) => {
    expect(formatIso(getPublishTime(at(12, 1, h, m)))).toBe(expected);
  });
});

describe("generateForecast", () => {
  const res = generateForecast(kurume, at(12, 1, 11, 30));

  it("本家と同じトップレベル構造を持つ", () => {
    expect(Object.keys(res)).toEqual([
      "publicTime", "publicTimeFormatted", "publishingOffice", "title", "link",
      "description", "forecasts", "location", "copyright",
    ]);
    expect(res.publicTime).toBe("2026-12-01T11:00:00+09:00");
    expect(res.publicTimeFormatted).toBe("2026/12/01 11:00:00");
    expect(res.publishingOffice).toBe("福岡管区気象台");
    expect(res.title).toBe("福岡県 久留米 の天気");
    expect(res.link).toBe("https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=400000");
    expect(res.location).toEqual({ area: "九州", prefecture: "福岡県", district: "筑後地方", city: "久留米" });
    expect(res.description.text).toBe(res.description.bodyText);
    expect(res.description.bodyText).toContain("１日は、");
    expect(res.description.bodyText).toContain("２日は、");
  });

  it("今日・明日・明後日の 3 日分", () => {
    expect(res.forecasts.map((f) => [f.date, f.dateLabel])).toEqual([
      ["2026-12-01", "今日"],
      ["2026-12-02", "明日"],
      ["2026-12-03", "明後日"],
    ]);
  });

  it("telop と画像が対応している", () => {
    for (const f of res.forecasts) {
      expect(f.image.title).toBe(f.telop);
      expect(f.image.url).toMatch(/^https:\/\/www\.jma\.go\.jp\/bosai\/forecast\/img\/\d{3}\.svg$/);
      expect(f.image).toMatchObject({ width: 80, height: 60 });
    }
  });

  it("今日の最低気温は null、11 時発表なら最高気温はある", () => {
    const today = res.forecasts[0]!;
    expect(today.temperature.min).toEqual({ celsius: null, fahrenheit: null });
    expect(today.temperature.max.celsius).toMatch(/^-?\d+$/);
  });

  it("華氏は摂氏から小数 1 桁で換算される", () => {
    for (const f of res.forecasts.slice(1)) {
      for (const t of [f.temperature.min, f.temperature.max]) {
        const c = Number(t.celsius);
        expect(t.fahrenheit).toBe(((c * 9) / 5 + 32).toFixed(1));
      }
    }
  });

  it("11 時発表では今日の T00_06 / T06_12 が --%", () => {
    const c = res.forecasts[0]!.chanceOfRain;
    expect(c.T00_06).toBe("--%");
    expect(c.T06_12).toBe("--%");
    expect(c.T12_18).toMatch(/^\d+%$/);
    expect(c.T18_24).toMatch(/^\d+%$/);
  });

  it("17 時発表では今日の最高気温が null、T12_18 まで --%", () => {
    const today = generateForecast(kurume, at(12, 1, 18)).forecasts[0]!;
    expect(today.temperature.max).toEqual({ celsius: null, fahrenheit: null });
    expect(today.chanceOfRain).toMatchObject({ T00_06: "--%", T06_12: "--%", T12_18: "--%" });
    expect(today.chanceOfRain.T18_24).toMatch(/^\d+%$/);
  });

  it("明後日の降水確率は全時間帯同じ値", () => {
    const c = res.forecasts[2]!.chanceOfRain;
    expect(new Set(Object.values(c)).size).toBe(1);
  });

  it("0〜4 時台は明後日の detail が null、今日の降水確率は --% なし", () => {
    const r = generateForecast(kurume, at(12, 1, 3));
    expect(r.publicTime).toBe("2026-11-30T17:00:00+09:00");
    expect(r.forecasts[0]!.date).toBe("2026-12-01");
    expect(r.forecasts[2]!.detail).toEqual({ weather: null, wind: null, wave: null });
    expect(Object.values(r.forecasts[0]!.chanceOfRain)).not.toContain("--%");
    expect(r.forecasts[0]!.temperature.max.celsius).not.toBeNull();
  });

  it("海なし地域は wave が null、海沿いは文字列", () => {
    const inland = generateForecast(utsunomiya, at(12, 1, 11));
    for (const f of inland.forecasts) expect(f.detail.wave).toBeNull();
    for (const f of res.forecasts) expect(f.detail.wave).toMatch(/メートル/);
  });

  it("同じ地域・同じ時刻なら同じ結果（決定的）", () => {
    expect(generateForecast(kurume, at(12, 1, 11, 30))).toEqual(generateForecast(kurume, at(12, 1, 11, 59)));
  });

  it("前日の「明日」と当日の「今日」は同じ天気", () => {
    const yesterday = generateForecast(kurume, at(11, 30, 11));
    const today = generateForecast(kurume, at(12, 1, 11));
    expect(yesterday.forecasts[1]!.telop).toBe(today.forecasts[0]!.telop);
    expect(yesterday.forecasts[1]!.temperature.max).toEqual(today.forecasts[0]!.temperature.max);
  });

  it("地域が違えば結果も変わる", () => {
    const a = generateForecast(kurume, at(12, 1, 11));
    const b = generateForecast(findArea("016010") as Area, at(12, 1, 11));
    expect(a.forecasts).not.toEqual(b.forecasts);
  });
});

describe("generateDayWeather", () => {
  it("全地点・1 年分で値の形式と範囲が妥当", () => {
    const start = fromJst(2026, 1, 1);
    for (const area of AREAS) {
      for (let i = 0; i < 365; i += 7) {
        const d = generateDayWeather(area, addDays(start, i));
        expect(d.min).toBeLessThan(d.max);
        expect(d.max).toBeLessThan(45);
        expect(d.min).toBeGreaterThan(-35);
        for (const v of Object.values(d.rain)) {
          expect(v % 10).toBe(0);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(100);
        }
        if (d.weather.kind === "snowy") expect(d.max).toBeLessThanOrEqual(SNOW_MAX_TEMP);
      }
    }
  });

  it("沖縄の夏は暖かく、北海道の冬は寒い", () => {
    const naha = findArea("471010") as Area;
    const sapporo = findArea("016010") as Area;
    expect(generateDayWeather(naha, fromJst(2026, 8, 1)).max).toBeGreaterThanOrEqual(26);
    expect(generateDayWeather(sapporo, fromJst(2026, 1, 20)).max).toBeLessThanOrEqual(3);
  });
});

describe("weatherCandidates", () => {
  it("寒い日は雪あり・雨のみの天気なし、暖かい日は雪なし", () => {
    const cold = weatherCandidates(SNOW_MAX_TEMP);
    expect(cold.some((w) => w.kind === "snowy")).toBe(true);
    expect(cold.some((w) => w.kind === "rainy")).toBe(false);
    const warm = weatherCandidates(SNOW_MAX_TEMP + 1);
    expect(warm.some((w) => w.kind === "snowy")).toBe(false);
    expect(warm.some((w) => w.kind === "rainy")).toBe(true);
  });
});
