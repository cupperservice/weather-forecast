import { AREAS } from "../data/areas.js";
import { generateForecast, type Forecast } from "./generator.js";
import { formatDate } from "./time.js";

export interface AreaSummary {
  id: string;
  city: string;
  district: string;
  prefecture: string;
  area: string;
}

export interface ChanceOfRainRange {
  /** 下限（%、この値を含む） */
  min?: number;
  /** 上限（%、この値を含む） */
  max?: number;
}

export interface AreaSearchResult {
  /** 判定対象の日付（今日、JST） */
  date: string;
  count: number;
  areas: AreaSummary[];
}

/**
 * 降水確率（時間帯ごと）の最大値。過ぎた時間帯（"--%"）は除く。
 * 判定できる時間帯がなければ null。
 */
export function maxChanceOfRain(chance: Forecast["chanceOfRain"]): number | null {
  const values = Object.values(chance)
    .filter((v) => v !== "--%")
    .map((v) => Number.parseInt(v, 10));
  return values.length === 0 ? null : Math.max(...values);
}

/**
 * 今日の降水確率の最大値が範囲内の地域を返す。
 * 値は /api/forecast の今日（forecasts[0]）の chanceOfRain と同じものを使う。
 */
export function findAreasByChanceOfRain(range: ChanceOfRainRange, now: Date = new Date()): AreaSearchResult {
  const min = range.min ?? 0;
  const max = range.max ?? 100;
  const areas = AREAS.filter((area) => {
    const today = generateForecast(area, now).forecasts[0];
    const value = today ? maxChanceOfRain(today.chanceOfRain) : null;
    return value !== null && value >= min && value <= max;
  }).map(({ id, city, district, prefecture, area }) => ({ id, city, district, prefecture, area }));

  return { date: formatDate(now), count: areas.length, areas };
}
