import { Hono, type Context } from "hono";
import { prettyJson } from "../lib/json.js";

/**
 * Kubernetes の probe 用ヘルスチェック。
 * 外部依存がなく天気データもメモリ上で生成するため、現時点では HTTP に応答できれば正常とする。
 */
export const health = new Hono();

const ok = (c: Context): Response => {
  c.header("Cache-Control", "no-store");
  return prettyJson(c, { status: "ok" });
};

/** livenessProbe 用: プロセスが生きているか */
health.get("/healthz", ok);

/** readinessProbe 用: トラフィックを受けられるか */
health.get("/readyz", ok);
