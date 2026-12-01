import { Hono } from "hono";
import { cors } from "hono/cors";
import { areas } from "./routes/areas.js";
import { docs } from "./routes/docs.js";
import { forecast } from "./routes/forecast.js";

export const app = new Hono();

app.use("/api/*", cors({ origin: "*" }));
app.route("/api/forecast", forecast);
app.route("/api/areas", areas);
app.route("/docs", docs);

// ルートはドキュメント（機能仕様）へリダイレクト
app.get("/", (c) => c.redirect("/docs/spec", 302));
