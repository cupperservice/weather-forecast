import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.js";
import { AREAS } from "../data/areas.js";
import { findAreasByChanceOfRain } from "../lib/search.js";
import { fromJst } from "../lib/time.js";
import { parsePercent } from "../routes/areas.js";

describe("GET /api/areas", () => {
  const now = fromJst(2026, 12, 1, 11, 30);
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("min / max で絞り込んだ地点を返す", async () => {
    const res = await app.request("/api/areas?min=30&max=60");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual(findAreasByChanceOfRain({ min: 30, max: 60 }, now));
  });

  it("条件なしは全地点", async () => {
    const json = await (await app.request("/api/areas")).json();
    expect(json.date).toBe("2026-12-01");
    expect(json.count).toBe(AREAS.length);
  });

  it("予報 API の今日の降水確率と整合する", async () => {
    const json = await (await app.request("/api/areas?min=70")).json();
    for (const a of json.areas as { id: string }[]) {
      const f = await (await app.request(`/api/forecast/city/${a.id}`)).json();
      const values = Object.values(f.forecasts[0].chanceOfRain as Record<string, string>)
        .filter((v) => v !== "--%")
        .map((v) => Number.parseInt(v, 10));
      expect(Math.max(...values)).toBeGreaterThanOrEqual(70);
    }
  });

  it("CORS を許可する", async () => {
    const res = await app.request("/api/areas", { headers: { Origin: "https://example.com" } });
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });

  it.each(["min=abc", "max=101", "min=-1", "min=1.5", "max=1000"])("不正な値 (%s) は 400", async (q) => {
    const res = await app.request(`/api/areas?${q}`);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "min and max must be integers between 0 and 100." });
  });

  it("min > max は 400", async () => {
    const res = await app.request("/api/areas?min=60&max=30");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "min must be less than or equal to max." });
  });
});

describe("parsePercent", () => {
  it.each([
    [undefined, undefined],
    ["", undefined],
    ["0", 0],
    ["100", 100],
    ["050", 50],
    ["101", null],
    ["-5", null],
    ["10%", null],
  ])("%s → %s", (input, expected) => {
    expect(parsePercent(input)).toBe(expected);
  });
});
