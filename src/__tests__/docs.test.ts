import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { app } from "../app.js";
import { DOCS_DIR, REDOC_SCRIPT, redocPage, renderMarkdownPage } from "../lib/docs.js";

describe("renderMarkdownPage", () => {
  it("見出し・表を HTML にし、最初の h1 をタイトルにする", () => {
    const html = renderMarkdownPage("# 仕様 <x>\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n");
    expect(html).toContain("<title>仕様 &lt;x&gt;</title>");
    expect(html).toMatch(/<h1>仕様 (&lt;|<)x(&gt;|>)<\/h1>/);
    expect(html).toContain("<table>");
    expect(html).toContain("<td>1</td>");
    expect(html).toContain('<html lang="ja">');
  });

  it("h1 がなければ既定のタイトル", () => {
    expect(renderMarkdownPage("本文のみ")).toContain("<title>ドキュメント</title>");
  });

  it("ナビゲーションで機能仕様を現在ページにする", () => {
    const html = renderMarkdownPage("# x");
    expect(html).toContain('<a href="/docs/spec" aria-current="page">機能仕様</a>');
    expect(html).toContain('<a href="/docs/api">API 仕様（Redoc）</a>');
  });
});

describe("redocPage", () => {
  it("Redoc のスクリプトと spec-url を含む", () => {
    const html = redocPage();
    expect(html).toContain('<redoc spec-url="/docs/openapi.yaml" disable-telemetry="true"></redoc>');
    // Redoc 3 の standalone バンドルは ES モジュールなので type="module" 必須
    expect(html).toContain(`<script type="module" src="${REDOC_SCRIPT}"></script>`);
    expect(REDOC_SCRIPT).toMatch(/redoc@\d+\.\d+\.\d+\//); // バージョン固定
    expect(html).toContain('<a href="/docs/api" aria-current="page">');
  });
});

describe("GET /docs", () => {
  it("ルート (/) は /docs/spec にリダイレクト", async () => {
    const res = await app.request("/");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/docs/spec");
  });

  it("/docs は /docs/spec にリダイレクト", async () => {
    const res = await app.request("/docs");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/docs/spec");
  });

  it("/docs/spec は spec.md を HTML で表示", async () => {
    const res = await app.request("/docs/spec");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("<h1>機能仕様</h1>");
    expect(html).toContain("<table>");
    // spec.md 内の相対リンクは /docs/openapi.yaml に解決される
    expect(html).toContain('href="openapi.yaml"');
  });

  it("/docs/api は Redoc ページ", async () => {
    const res = await app.request("/docs/api");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    expect(await res.text()).toContain('spec-url="/docs/openapi.yaml"');
  });

  it("/docs/openapi.yaml はファイルをそのまま返す", async () => {
    const res = await app.request("/docs/openapi.yaml");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/yaml");
    expect(await res.text()).toBe(await readFile(new URL("openapi.yaml", DOCS_DIR), "utf8"));
  });

  it("docs には CORS ヘッダーを付けない（API のみ）", async () => {
    const res = await app.request("/docs/spec", { headers: { Origin: "https://example.com" } });
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});
