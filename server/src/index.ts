import { buildApp } from "./app";

const port = Number(process.env.PORT ?? "3000");
const host = process.env.HOST ?? "0.0.0.0";
const app = buildApp({
  dbPath: process.env.DB_PATH,
  serveClient: process.env.NODE_ENV === "production"
});

try {
  await app.listen({ port, host });
  app.log.info("server started");
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
