import { readFile } from "node:fs/promises";
import { marked } from "marked";

/**
 * docs ディレクトリ。src/lib/ からも dist/lib/ からも <root>/docs/ を指す。
 */
export const DOCS_DIR = new URL("../../docs/", import.meta.url);

/** 配信するドキュメント */
export type DocName = "spec.md" | "openapi.yaml";

/** docs 配下のファイルを読む（開発中の編集がすぐ反映されるよう、リクエストごとに読む） */
export function readDoc(name: DocName): Promise<string> {
  return readFile(new URL(name, DOCS_DIR), "utf8");
}

export const REDOC_SCRIPT = "https://cdn.jsdelivr.net/npm/redoc@3.1.0/bundles/redoc.standalone.js";

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const STYLE = `
:root { --bg: #ffffff; --fg: #1f2328; --muted: #59636e; --border: #d1d9e0; --code-bg: #f6f8fa; --link: #0969da; --nav-bg: #f6f8fa; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #0d1117; --fg: #e6edf3; --muted: #9198a1; --border: #3d444d; --code-bg: #151b23; --link: #4493f8; --nav-bg: #151b23; }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", sans-serif; line-height: 1.7; }
nav { position: sticky; top: 0; z-index: 10; display: flex; gap: 20px; flex-wrap: wrap; padding: 12px 16px; background: var(--nav-bg); border-bottom: 1px solid var(--border); font-size: 14px; }
nav a { color: var(--fg); text-decoration: none; }
nav a[aria-current="page"] { font-weight: 700; color: var(--link); }
main { max-width: 960px; margin: 0 auto; padding: 24px 16px 64px; }
a { color: var(--link); }
h1, h2 { border-bottom: 1px solid var(--border); padding-bottom: .3em; }
h2 { margin-top: 2em; }
table { border-collapse: collapse; display: block; overflow-x: auto; margin: 1em 0; }
th, td { border: 1px solid var(--border); padding: 6px 12px; text-align: left; vertical-align: top; }
th { background: var(--code-bg); }
code { background: var(--code-bg); padding: .15em .35em; border-radius: 4px; font-size: 90%; }
pre { background: var(--code-bg); padding: 12px 16px; border-radius: 6px; overflow-x: auto; }
pre code { padding: 0; background: none; }
`;

type NavKey = "spec" | "api";

function nav(current: NavKey): string {
  const link = (key: NavKey, href: string, label: string) =>
    `<a href="${href}"${key === current ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<nav>${link("spec", "/docs/spec", "機能仕様")}${link("api", "/docs/api", "API 仕様（Redoc）")}<a href="/docs/openapi.yaml">openapi.yaml</a></nav>`;
}

function layout(title: string, current: NavKey, body: string, head = ""): string {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${STYLE}</style>
${head}
</head>
<body>
${nav(current)}
${body}
</body>
</html>
`;
}

/** Markdown の最初の h1 をページタイトルにする */
function titleOf(markdown: string, fallback: string): string {
  return /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? fallback;
}

/** Markdown を HTML ページにする（GFM の表に対応） */
export function renderMarkdownPage(markdown: string): string {
  const html = marked.parse(markdown, { gfm: true, async: false });
  return layout(titleOf(markdown, "ドキュメント"), "spec", `<main>${html}</main>`);
}

/**
 * Redoc で openapi.yaml を表示するページ。
 * - Redoc 3 の standalone バンドルは ES モジュールなので type="module" で読み込む
 *   （通常の script では `export` で構文エラーになり何も表示されない）
 * - 閲覧者の利用状況が Redocly に送信されないよう、テレメトリーを無効化する
 */
export function redocPage(specUrl = "/docs/openapi.yaml"): string {
  return layout(
    "API 仕様",
    "api",
    `<redoc spec-url="${escapeHtml(specUrl)}" disable-telemetry="true"></redoc>\n<script type="module" src="${REDOC_SCRIPT}"></script>`,
  );
}
