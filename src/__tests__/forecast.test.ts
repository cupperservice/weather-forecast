import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.js";
import { fromJst } from "../lib/time.js";

describe("GET /api/forecast", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(fromJst(2026, 12, 1, 11, 30));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("パス形式で天気予報を返す", async () => {
    const res = await app.request("/api/forecast/city/400040");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const json = await res.json();
    expect(json.title).toBe("福岡県 久留米 の天気");
    expect(json.publicTime).toBe("2026-12-01T11:00:00+09:00");
    expect(json.forecasts).toHaveLength(3);
  });

  it("本家同様 4 スペースインデントの JSON", async () => {
    const body = await (await app.request("/api/forecast/city/400040")).text();
    expect(body.startsWith('{\n    "publicTime"')).toBe(true);
  });

  it("同じ日に何度叩いても同じ結果", async () => {
    const first = await (await app.request("/api/forecast/city/130010")).text();
    vi.setSystemTime(fromJst(2026, 12, 1, 16, 59));
    const second = await (await app.request("/api/forecast/city/130010")).text();
    expect(second).toBe(first);
  });

  it("CORS を許可する", async () => {
    const res = await app.request("/api/forecast/city/400040", { headers: { Origin: "https://example.com" } });
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });

  it.each(["/api/forecast/city/999999", "/api/forecast/city/abc"])(
    "不正な ID (%s) は 200 でエラー JSON",
    async (path) => {
      const res = await app.request(path);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ error: "The specified city ID is invalid." });
    },
  );

  it.each(["/api/forecast", "/api/forecast?city=400040"])(
    "クエリ形式は提供しない (%s は 404)",
    async (path) => {
      const res = await app.request(path);
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ message: "" });
    },
  );
});
