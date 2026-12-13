import { describe, expect, it } from "vitest";
import { buildApp } from "./app";
import { RoomStore } from "./room-store";

describe("GET /api/health", () => {
  it("returns ok", async () => {
    const app = buildApp();

    const response = await app.inject({
      method: "GET",
      url: "/api/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });
});

describe("RoomStore", () => {
  it("creates a room with the creator as participant", () => {
    const store = new RoomStore();
    const room = store.createRoom("Ana");

    expect(room.participants).toEqual([{ name: "Ana" }]);
    expect(room.status).toBe("waiting");
    store.close();
  });

  it("joins a room and rejects a duplicate name", () => {
    const store = new RoomStore();
    const room = store.createRoom("Ana");
    const joined = store.joinRoom(room.code, "Leo");

    expect(joined.ok).toBe(true);
    expect(store.getRoom(room.code)?.participants).toEqual([
      { name: "Ana" },
      { name: "Leo" }
    ]);
    expect(store.joinRoom(room.code, "ana")).toEqual({
      ok: false,
      reason: "name-taken"
    });
    store.close();
  });
});

describe("room API", () => {
  it("creates and joins a room", async () => {
    const app = buildApp({ dbPath: ":memory:" });
    const created = await app.inject({
      method: "POST",
      url: "/api/rooms",
      payload: { name: "Ana" }
    });

    expect(created.statusCode).toBe(201);
    const room = created.json();
    const joined = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Leo" }
    });
    expect(joined.statusCode).toBe(200);

    const duplicate = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "ana" }
    });
    expect(duplicate.statusCode).toBe(409);
    await app.close();
  });
});
