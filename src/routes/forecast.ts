import { Hono, type Context } from "hono";
import { findArea } from "../data/areas.js";
import { generateForecast } from "../lib/generator.js";

/** 本家と同じく 4 スペースインデントの JSON を返す */
function prettyJson(c: Context, body: unknown, status: 200 | 404 = 200): Response {
  return c.body(JSON.stringify(body, null, 4), status, { "Content-Type": "application/json" });
}

function respond(c: Context, city: string | undefined): Response {
  // city 未指定は本家同様 404
  if (city === undefined || city === "") return prettyJson(c, { message: "" }, 404);
  const area = findArea(city);
  // 不正な ID は本家同様 HTTP 200 でエラー JSON を返す
  if (!area) return prettyJson(c, { error: "The specified city ID is invalid." });
  return prettyJson(c, generateForecast(area, new Date()));
}

export const forecast = new Hono();

forecast.get("/", (c) => respond(c, c.req.query("city")));
forecast.get("/city/:city", (c) => respond(c, c.req.param("city")));
