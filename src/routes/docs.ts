import { Hono } from "hono";
import { readDoc, redocPage, renderMarkdownPage } from "../lib/docs.js";

/** ドキュメント閲覧用ページ */
export const docs = new Hono();

docs.get("/", (c) => c.redirect("/docs/spec", 302));

docs.get("/spec", async (c) => c.html(renderMarkdownPage(await readDoc("spec.md"))));

docs.get("/api", (c) => c.html(redocPage()));

docs.get("/openapi.yaml", async (c) =>
  c.body(await readDoc("openapi.yaml"), 200, { "Content-Type": "application/yaml; charset=utf-8" }),
);
