/**
 * 天気コード表（気象庁の天気アイコンコードの一部）。
 * アイコン画像は https://www.jma.go.jp/bosai/forecast/img/{code}.svg
 */

export type WeatherKind = "sunny" | "cloudy" | "rainy" | "snowy";

export interface WeatherDef {
  code: string;
  /** telop / image.title */
  telop: string;
  /** detail.weather */
  detail: string;
  /** 主な天気（概況文の生成に使う） */
  kind: WeatherKind;
  /** 雨天度 0〜4（降水確率の基準） */
  wetness: 0 | 1 | 2 | 3 | 4;
  /** 抽選時の重み */
  weight: number;
}

export const WEATHERS: readonly WeatherDef[] = [
  { code: "100", telop: "晴れ", detail: "晴れ", kind: "sunny", wetness: 0, weight: 10 },
  { code: "101", telop: "晴時々曇", detail: "晴れ　時々　くもり", kind: "sunny", wetness: 0, weight: 6 },
  { code: "102", telop: "晴一時雨", detail: "晴れ　一時　雨", kind: "sunny", wetness: 2, weight: 2 },
  { code: "110", telop: "晴のち時々曇", detail: "晴れ　後　時々　くもり", kind: "sunny", wetness: 0, weight: 3 },
  { code: "111", telop: "晴のち曇", detail: "晴れ　後　くもり", kind: "sunny", wetness: 1, weight: 4 },
  { code: "112", telop: "晴のち一時雨", detail: "晴れ　後　一時　雨", kind: "sunny", wetness: 2, weight: 2 },
  { code: "200", telop: "曇り", detail: "くもり", kind: "cloudy", wetness: 1, weight: 8 },
  { code: "201", telop: "曇時々晴", detail: "くもり　時々　晴れ", kind: "cloudy", wetness: 1, weight: 6 },
  { code: "202", telop: "曇一時雨", detail: "くもり　一時　雨", kind: "cloudy", wetness: 2, weight: 4 },
  { code: "203", telop: "曇時々雨", detail: "くもり　時々　雨", kind: "cloudy", wetness: 3, weight: 3 },
  { code: "210", telop: "曇のち時々晴", detail: "くもり　後　時々　晴れ", kind: "cloudy", wetness: 1, weight: 2 },
  { code: "211", telop: "曇のち晴", detail: "くもり　後　晴れ", kind: "cloudy", wetness: 1, weight: 3 },
  { code: "212", telop: "曇のち一時雨", detail: "くもり　後　一時　雨", kind: "cloudy", wetness: 2, weight: 2 },
  { code: "214", telop: "曇のち雨", detail: "くもり　後　雨", kind: "cloudy", wetness: 3, weight: 2 },
  { code: "300", telop: "雨", detail: "雨", kind: "rainy", wetness: 4, weight: 4 },
  { code: "301", telop: "雨時々晴", detail: "雨　時々　晴れ", kind: "rainy", wetness: 3, weight: 1 },
  { code: "302", telop: "雨時々止む", detail: "雨　時々　止む", kind: "rainy", wetness: 3, weight: 1 },
  { code: "311", telop: "雨のち晴", detail: "雨　後　晴れ", kind: "rainy", wetness: 3, weight: 2 },
  { code: "313", telop: "雨のち曇", detail: "雨　後　くもり", kind: "rainy", wetness: 3, weight: 2 },
  { code: "104", telop: "晴一時雪", detail: "晴れ　一時　雪", kind: "snowy", wetness: 2, weight: 1 },
  { code: "204", telop: "曇一時雪", detail: "くもり　一時　雪", kind: "snowy", wetness: 2, weight: 3 },
  { code: "400", telop: "雪", detail: "雪", kind: "snowy", wetness: 4, weight: 4 },
  { code: "402", telop: "雪時々止む", detail: "雪　時々　止む", kind: "snowy", wetness: 3, weight: 2 },
  { code: "413", telop: "雪のち曇", detail: "雪　後　くもり", kind: "snowy", wetness: 3, weight: 2 },
];

/** 雪の天気を抽選対象にする最高気温の上限（℃） */
export const SNOW_MAX_TEMP = 5;

/** 最高気温に応じた抽選候補（寒ければ雪あり、そうでなければ雪なし） */
export function weatherCandidates(maxCelsius: number): WeatherDef[] {
  const snow = maxCelsius <= SNOW_MAX_TEMP;
  return WEATHERS.filter((w) => (snow ? w.kind !== "rainy" : w.kind !== "snowy"));
}
