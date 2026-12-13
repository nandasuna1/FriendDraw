import Fastify from "fastify";
import pino from "pino";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const logPath = fileURLToPath(new URL("../../logs/app.log", import.meta.url));
mkdirSync(dirname(logPath), { recursive: true });

const logger = pino(
  { level: "info" },
  pino.destination({ dest: logPath, mkdir: true, sync: false })
);

export function buildApp() {
  const app = Fastify({
    loggerInstance: logger
  });

  app.get("/api/health", async () => {
    return { status: "ok" };
  });

  return app;
}
