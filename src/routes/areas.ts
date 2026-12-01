import { Hono } from "hono";
import { prettyJson } from "../lib/json.js";
import { findAreasByChanceOfRain } from "../lib/search.js";

/** 0〜100 の整数として解釈する。未指定は undefined、不正なら null */
export function parsePercent(value: string | undefined): number | undefined | null {
  if (value === undefined || value === "") return undefined;
  if (!/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  return n <= 100 ? n : null;
}

export const areas = new Hono();

areas.get("/", (c) => {
  const min = parsePercent(c.req.query("min"));
  const max = parsePercent(c.req.query("max"));
  if (min === null || max === null) {
    return prettyJson(c, { error: "min and max must be integers between 0 and 100." }, 400);
  }
  if (min !== undefined && max !== undefined && min > max) {
    return prettyJson(c, { error: "min must be less than or equal to max." }, 400);
  }
  return prettyJson(c, findAreasByChanceOfRain({ min, max }, new Date()));
});
