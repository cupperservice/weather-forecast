import { Hono } from "hono";
import { findArea } from "../data/areas.js";
import { generateForecast } from "../lib/generator.js";
import { prettyJson } from "../lib/json.js";

/** 天気予報 API（パス形式 /api/forecast/city/:city のみ対応） */
export const forecast = new Hono();

forecast.get("/city/:city", (c) => {
  const area = findArea(c.req.param("city"));
  // 不正な ID は本家同様 HTTP 200 でエラー JSON を返す
  if (!area) return prettyJson(c, { error: "The specified city ID is invalid." });
  return prettyJson(c, generateForecast(area, new Date()));
});

// クエリ形式（/api/forecast?city=...）は提供しない。本家の city 未指定時と同じ 404 を返す
forecast.get("/", (c) => prettyJson(c, { message: "" }, 404));
