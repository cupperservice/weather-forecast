import type { Area, Climate } from "../data/areas.js";
import { weatherCandidates, type WeatherDef, type WeatherKind } from "../data/weathers.js";
import { createRng, type Rng } from "./random.js";
import { addDays, dayOfYear, formatDate, formatIso, formatJa, fromJst, toFullWidth, toJst } from "./time.js";

// ---- レスポンス型（weather.tsukumijima.net と同じ構造） ----

export interface Temperature {
  celsius: string | null;
  fahrenheit: string | null;
}

export type RainSlot = "T00_06" | "T06_12" | "T12_18" | "T18_24";

export interface Forecast {
  date: string;
  dateLabel: "今日" | "明日" | "明後日";
  telop: string;
  detail: { weather: string | null; wind: string | null; wave: string | null };
  temperature: { min: Temperature; max: Temperature };
  chanceOfRain: Record<RainSlot, string>;
  image: { title: string; url: string; width: number; height: number };
}

export interface ForecastResponse {
  publicTime: string;
  publicTimeFormatted: string;
  publishingOffice: string;
  title: string;
  link: string;
  description: {
    publicTime: string;
    publicTimeFormatted: string;
    headlineText: string;
    bodyText: string;
    text: string;
  };
  forecasts: Forecast[];
  location: { area: string; prefecture: string; district: string; city: string };
  copyright: {
    title: string;
    link: string;
    image: { title: string; link: string; url: string; width: number; height: number };
    provider: { link: string; name: string; note: string }[];
  };
}

export const COPYRIGHT: ForecastResponse["copyright"] = {
  title: "(C) 天気予報 API（livedoor 天気互換）",
  link: "https://weather.tsukumijima.net/",
  image: {
    title: "天気予報 API（livedoor 天気互換）",
    link: "https://weather.tsukumijima.net/",
    url: "https://weather.tsukumijima.net/logo.png",
    width: 120,
    height: 120,
  },
  provider: [
    {
      link: "https://www.jma.go.jp/jma/",
      name: "気象庁 Japan Meteorological Agency",
      note: "気象庁 HP にて配信されている天気予報を JSON データへ編集しています。",
    },
  ],
};

// ---- 発表時刻 ----

/** 予報の発表時刻（5 / 11 / 17 時）。0〜4 時台は前日 17 時 */
export function getPublishTime(now: Date): Date {
  const p = toJst(now);
  const hour = p.hour >= 17 ? 17 : p.hour >= 11 ? 11 : p.hour >= 5 ? 5 : -7; // -7 = 前日 17 時
  return fromJst(p.year, p.month, p.day, hour);
}

// ---- 日ごとの天気（シード = 地域 ID + 日付 で決定的） ----

const RAIN_SLOTS: RainSlot[] = ["T00_06", "T06_12", "T12_18", "T18_24"];

/** 気候区分ごとの年平均気温・年較差の半分・日較差 */
const CLIMATE: Record<Climate, { mean: number; amp: number; range: number }> = {
  subarctic: { mean: 8, amp: 13, range: 8 },
  tohoku: { mean: 11, amp: 12, range: 8 },
  temperate: { mean: 15.5, amp: 10.5, range: 8 },
  warm: { mean: 17, amp: 9.5, range: 8 },
  subtropical: { mean: 23, amp: 5.5, range: 5 },
};

/** 雨天度ごとの降水確率の範囲（%） */
const RAIN_RANGE: Record<WeatherDef["wetness"], [number, number]> = {
  0: [0, 10],
  1: [10, 30],
  2: [30, 50],
  3: [50, 70],
  4: [70, 100],
};

const WIND_DIRS = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
const WAVES = ["０．５メートル", "１メートル", "１．５メートル", "２メートル", "２．５メートル", "３メートル"];

export interface DayWeather {
  weather: WeatherDef;
  min: number;
  max: number;
  /** 時間帯ごとの降水確率（10% 刻み） */
  rain: Record<RainSlot, number>;
  wind: string;
  wave: string;
}

const round10 = (n: number): number => Math.min(100, Math.max(0, Math.round(n / 10) * 10));

function generateWind(rng: Rng): string {
  const first = `${rng.pick(WIND_DIRS)}の風`;
  const r = rng.next();
  if (r < 0.4) return `${first}　後　${rng.pick(WIND_DIRS)}の風`;
  if (r < 0.55) return `${first}　やや強く`;
  return first;
}

function generateWave(rng: Rng): string {
  const i = rng.int(0, WAVES.length - 2);
  return rng.next() < 0.3 ? `${WAVES[i]}　後　${WAVES[i + 1]}` : WAVES[i]!;
}

/**
 * ある地域・ある日の天気を生成する。
 * 同じ地域・同じ日付なら、いつ呼んでも同じ結果になる。
 */
export function generateDayWeather(area: Area, date: Date): DayWeather {
  const rng = createRng(`${area.id}:${formatDate(date)}`);
  const c = CLIMATE[area.climate];
  // 1 月 20 日ごろを最寒とする季節変動
  const seasonal = c.mean - c.amp * Math.cos((2 * Math.PI * (dayOfYear(date) - 20)) / 365);

  let max = Math.round(seasonal + c.range / 2 + rng.int(-3, 3));
  const weather = rng.weighted(weatherCandidates(max));
  if (weather.wetness >= 3) max -= 2; // 雨や雪の日は気温が上がりにくい
  const min = Math.min(Math.round(seasonal - c.range / 2 + rng.int(-3, 3)), max - 1);

  const [lo, hi] = RAIN_RANGE[weather.wetness];
  const rain = Object.fromEntries(RAIN_SLOTS.map((s) => [s, round10(rng.int(lo, hi))])) as Record<RainSlot, number>;

  return { weather, min, max, rain, wind: generateWind(rng), wave: generateWave(rng) };
}

// ---- レスポンス組み立て ----

const toTemperature = (celsius: number | null): Temperature =>
  celsius === null
    ? { celsius: null, fahrenheit: null }
    : { celsius: String(celsius), fahrenheit: ((celsius * 9) / 5 + 32).toFixed(1) };

const LABELS: Forecast["dateLabel"][] = ["今日", "明日", "明後日"];

function buildForecast(area: Area, date: Date, index: number, publishTime: Date, now: Date): Forecast {
  const day = generateDayWeather(area, date);
  const nowHour = toJst(now).hour;
  const isTodayPublish = formatDate(publishTime) === formatDate(date);
  const publishHour = toJst(publishTime).hour;

  let chanceOfRain: Record<RainSlot, string>;
  if (index === 2) {
    // 明後日は週間予報相当: 全時間帯同じ値
    const avg = round10(RAIN_SLOTS.reduce((s, k) => s + day.rain[k], 0) / RAIN_SLOTS.length);
    chanceOfRain = Object.fromEntries(RAIN_SLOTS.map((s) => [s, `${avg}%`])) as Record<RainSlot, string>;
  } else {
    chanceOfRain = Object.fromEntries(
      RAIN_SLOTS.map((s) => {
        const start = Number(s.slice(1, 3));
        const past = index === 0 && isTodayPublish && start < publishHour;
        return [s, past ? "--%" : `${day.rain[s]}%`];
      }),
    ) as Record<RainSlot, string>;
  }

  // 0〜4 時台は明後日の詳細が取得できない（本家の仕様に合わせる）
  const noDetail = index === 2 && nowHour < 5;
  const telop = day.weather.telop;

  return {
    date: formatDate(date),
    dateLabel: LABELS[index]!,
    telop,
    detail: {
      weather: noDetail ? null : day.weather.detail,
      wind: noDetail ? null : day.wind,
      wave: noDetail || area.inland ? null : day.wave,
    },
    temperature: {
      // 今日の最低気温は常に null、17 時発表では今日の最高気温も null
      min: toTemperature(index === 0 ? null : day.min),
      max: toTemperature(index === 0 && isTodayPublish && publishHour === 17 ? null : day.max),
    },
    chanceOfRain,
    image: {
      title: telop,
      url: `https://www.jma.go.jp/bosai/forecast/img/${day.weather.code}.svg`,
      width: 80,
      height: 60,
    },
  };
}

const PHRASES: Record<WeatherKind, string> = {
  sunny: "高気圧に覆われて晴れ",
  cloudy: "気圧の谷や湿った空気の影響で曇り",
  rainy: "前線や低気圧の影響で雨",
  snowy: "冬型の気圧配置となり雪",
};

function buildBodyText(area: Area, dates: Date[]): string {
  const kinds = dates.map((d) => generateDayWeather(area, d).weather.kind);
  const dayNum = (d: Date) => toFullWidth(String(toJst(d).day));
  return [
    `　${area.prefecture}は、${PHRASES[kinds[0]!]}となっています。`,
    `　${dayNum(dates[0]!)}日は、${PHRASES[kinds[0]!]}となるでしょう。`,
    `　${dayNum(dates[1]!)}日は、${PHRASES[kinds[1]!]}となるでしょう。`,
  ].join("\n\n");
}

/** 指定地域・指定時刻の天気予報レスポンスを生成する */
export function generateForecast(area: Area, now: Date = new Date()): ForecastResponse {
  const publishTime = getPublishTime(now);
  const p = toJst(now);
  const today = fromJst(p.year, p.month, p.day);
  const dates = [0, 1, 2].map((i) => addDays(today, i));
  const descriptionTime = new Date(publishTime.getTime() - 30 * 60 * 1000);
  const bodyText = buildBodyText(area, dates);

  return {
    publicTime: formatIso(publishTime),
    publicTimeFormatted: formatJa(publishTime),
    publishingOffice: area.publishingOffice,
    title: `${area.prefecture} ${area.city} の天気`,
    link: `https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=${area.officeCode}`,
    description: {
      publicTime: formatIso(descriptionTime),
      publicTimeFormatted: formatJa(descriptionTime),
      headlineText: "",
      bodyText,
      text: bodyText,
    },
    forecasts: dates.map((d, i) => buildForecast(area, d, i, publishTime, now)),
    location: { area: area.area, prefecture: area.prefecture, district: area.district, city: area.city },
    copyright: COPYRIGHT,
  };
}
