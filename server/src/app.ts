import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import pino from "pino";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { ServerResponse } from "node:http";
import { z } from "zod";
import { RoomStore } from "./room-store";

const logPath = fileURLToPath(new URL("../../logs/app.log", import.meta.url));
mkdirSync(dirname(logPath), { recursive: true });

const fileStream = pino.destination({ dest: logPath, mkdir: true, sync: false });
const loggerStream =
  process.env.NODE_ENV === "production"
    ? pino.multistream([
        { stream: fileStream },
        { stream: process.stdout }
      ])
    : fileStream;
const logger = pino({ level: "info" }, loggerStream);

export function buildApp(options: {
  dbPath?: string;
  now?: () => number;
  serveClient?: boolean;
} = {}) {
  const app = Fastify({
    loggerInstance: logger
  });
  const dbPath = options.dbPath ?? fileURLToPath(new URL("../../frienddraw.db", import.meta.url));
  const store = new RoomStore(dbPath, (event, fields) => app.log.info(fields ?? {}, event), options.now);
  const eventClients = new Set<ServerResponse>();

  app.get("/api/health", async () => {
    return { status: "ok" };
  });

  app.post("/api/rooms", async (request, reply) => {
    const schema = z.object({ name: z.string().trim().min(1) });
    const result = schema.safeParse(request.body);
    if (!result.success) {
      app.log.error("room create rejected");
      return reply.code(400).send({ error: "Name is required" });
    }
    const room = store.createRoom(result.data.name);
    return reply.code(201).send(room);
  });

  app.post("/api/rooms/:code/join", async (request, reply) => {
    const schema = z.object({ name: z.string().trim().min(1) });
    const result = schema.safeParse(request.body);
    if (!result.success) {
      app.log.error("room join rejected");
      return reply.code(400).send({ error: "Name is required" });
    }
    const params = z.object({ code: z.string().trim().min(1) }).parse(request.params);
    const joined = store.joinRoom(params.code, result.data.name);
    if (!joined.ok) {
      app.log.error({ reason: joined.reason }, "room join rejected");
      const status =
        joined.reason === "name-taken" || joined.reason === "room-full" ? 409 : 404;
      const error =
        joined.reason === "name-taken"
          ? "That name is taken"
          : joined.reason === "room-started"
            ? "The room draw has started"
            : joined.reason === "room-full"
              ? "This room is full"
              : joined.reason === "room-expired"
                ? "This room has expired"
                : "Room not found";
      return reply.code(status).send({ error });
    }

    for (const client of eventClients) {
      client.write(`data: ${JSON.stringify(joined.room)}\n\n`);
    }
    return reply.send(joined.room);
  });

  app.post("/api/rooms/:code/draw", async (request, reply) => {
    const schema = z.object({ name: z.string().trim().min(1) });
    const result = schema.safeParse(request.body);
    if (!result.success) {
      app.log.error("draw start rejected");
      return reply.code(400).send({ error: "Name is required" });
    }
    const params = z.object({ code: z.string().trim().min(1) }).parse(request.params);
    const started = store.startDraw(params.code, result.data.name);
    if (!started.ok) {
      app.log.error({ reason: started.reason }, "draw start rejected");
      const status = started.reason === "too-few-participants" ? 409 : 403;
      const error =
        started.reason === "too-few-participants"
          ? "At least three participants are required"
          : started.reason === "not-creator"
            ? "Only the creator can start the draw"
            : "The room draw cannot be started";
      return reply.code(status).send({ error });
    }

    for (const client of eventClients) {
      client.write(`data: ${JSON.stringify(started.room)}\n\n`);
    }
    return started.room;
  });

  app.get("/api/rooms/:code", async (request, reply) => {
    const params = z.object({ code: z.string().trim().min(1) }).parse(request.params);
    const room = store.getRoom(params.code);
    if (!room) {
      app.log.error({ code: params.code }, "room list read failed");
      return reply.code(404).send({ error: "Room not found" });
    }
    return room;
  });

  app.get("/api/rooms/:code/results/:name", async (request, reply) => {
    const params = z.object({
      code: z.string().trim().min(1),
      name: z.string().trim().min(1)
    }).parse(request.params);
    const room = store.getRoom(params.code);
    if (!room) {
      app.log.error({ code: params.code }, "participant result read rejected");
      return reply.code(404).send({ error: "Room not found" });
    }
    if (room.status !== "started") {
      app.log.error({ code: params.code, name: params.name }, "participant result read rejected");
      return reply.code(409).send({ error: "The draw has not started" });
    }
    const participant = room.participants.find(
      (item) => item.name.toLowerCase() === params.name.toLowerCase()
    );
    if (!participant) {
      app.log.error({ code: params.code, name: params.name }, "participant result read rejected");
      return reply.code(404).send({ error: "Participant not found" });
    }
    const recipient = store.getRecipient(params.code, participant.name);
    if (!recipient) {
      app.log.error({ code: params.code, name: participant.name }, "participant result read rejected");
      return reply.code(409).send({ error: "Recipient not assigned" });
    }
    app.log.info({ code: params.code, name: participant.name }, "participant result read");
    return { recipient };
  });

  app.get("/api/rooms/:code/events", async (request, reply) => {
    const params = z.object({ code: z.string().trim().min(1) }).parse(request.params);
    const room = store.getRoom(params.code);
    if (!room) return reply.code(404).send({ error: "Room not found" });

    reply.raw.setHeader("Content-Type", "text/event-stream");
    reply.raw.setHeader("Cache-Control", "no-cache");
    reply.raw.setHeader("Connection", "keep-alive");
    reply.raw.write(`data: ${JSON.stringify(room)}\n\n`);
    eventClients.add(reply.raw);
    request.raw.on("close", () => eventClients.delete(reply.raw));
    return reply.hijack();
  });

  app.addHook("onClose", async () => {
    store.close();
  });

  if (options.serveClient) {
    const clientRoot = fileURLToPath(new URL("../../client/dist", import.meta.url));
    app.register(fastifyStatic, {
      root: clientRoot,
      wildcard: false
    });
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith("/api")) {
        return reply.code(404).send({ error: "Not found" });
      }
      return reply.sendFile("index.html");
    });
  } else {
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith("/api")) {
        return reply.code(404).send({ error: "Not found" });
      }
      return reply.code(404).send({ error: "Not found" });
    });
  }

  return app;
}
