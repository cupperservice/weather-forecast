import { Hono } from "hono";
import { cors } from "hono/cors";
import { forecast } from "./routes/forecast.js";

export const app = new Hono();

app.use("/api/*", cors({ origin: "*" }));
app.route("/api/forecast", forecast);
