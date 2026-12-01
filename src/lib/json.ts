import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

/** 本家と同じく 4 スペースインデントの JSON を返す */
export function prettyJson(c: Context, body: unknown, status: ContentfulStatusCode = 200): Response {
  return c.body(JSON.stringify(body, null, 4), status, { "Content-Type": "application/json" });
}
