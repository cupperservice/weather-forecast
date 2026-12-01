import { describe, expect, it } from "vitest";
import { app } from "../app.js";

describe.each(["/healthz", "/readyz"])("GET %s", (path) => {
  it("200 で {status: ok} を返す", async () => {
    const res = await app.request(path);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("キャッシュさせない", async () => {
    const res = await app.request(path);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("HEAD でも 200", async () => {
    const res = await app.request(path, { method: "HEAD" });
    expect(res.status).toBe(200);
  });

  it("CORS ヘッダーを付けない", async () => {
    const res = await app.request(path, { headers: { Origin: "https://example.com" } });
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});
