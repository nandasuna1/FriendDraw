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

describe("HTTP fallback", () => {
  it("returns JSON for unknown API paths", async () => {
    const app = buildApp({ dbPath: ":memory:" });

    const response = await app.inject({
      method: "GET",
      url: "/api/missing"
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: "Not found" });
    await app.close();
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

  it("starts a draw with one non-self recipient for every participant", () => {
    const store = new RoomStore();
    const room = store.createRoom("Ana");
    store.joinRoom(room.code, "Leo");
    store.joinRoom(room.code, "Sam");

    const started = store.startDraw(room.code, "Ana");
    expect(started.ok).toBe(true);
    expect(store.startDraw(room.code, "Leo").ok).toBe(false);
    const rejectedJoin = store.joinRoom(room.code, "Mia");
    expect(rejectedJoin.ok).toBe(false);
    if (!rejectedJoin.ok) expect(rejectedJoin.reason).toBe("room-started");
    for (const name of ["Ana", "Leo", "Sam"]) {
      const recipient = store.getRecipient(room.code, name);
      expect(recipient).toBeDefined();
      expect(recipient).not.toBe(name);
    }
    store.close();
  });

  it("rejects a draw with fewer than three participants", () => {
    const store = new RoomStore();
    const room = store.createRoom("Ana");
    store.joinRoom(room.code, "Leo");
    expect(store.startDraw(room.code, "Ana")).toEqual({
      ok: false,
      reason: "too-few-participants"
    });
    store.close();
  });

  it("rejects joins when a room reaches fifty participants", () => {
    const store = new RoomStore();
    const room = store.createRoom("Participant 1");
    for (let index = 2; index <= 50; index += 1) {
      expect(store.joinRoom(room.code, `Participant ${index}`).ok).toBe(true);
    }
    expect(store.joinRoom(room.code, "Participant 51")).toEqual({
      ok: false,
      reason: "room-full"
    });
    store.close();
  });

  it("expires rooms five days after creation", () => {
    let now = 1_000;
    const store = new RoomStore(":memory:", undefined, () => now);
    const room = store.createRoom("Ana");
    now += 5 * 24 * 60 * 60 * 1000;
    expect(store.joinRoom(room.code, "Leo")).toEqual({
      ok: false,
      reason: "room-expired"
    });
    expect(store.getRoom(room.code)).toBeUndefined();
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

  it("starts a draw only for the creator with at least three participants", async () => {
    const app = buildApp({ dbPath: ":memory:" });
    const created = await app.inject({
      method: "POST",
      url: "/api/rooms",
      payload: { name: "Ana" }
    });
    const room = created.json();
    await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Leo" }
    });
    await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Sam" }
    });

    const rejected = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/draw`,
      payload: { name: "Leo" }
    });
    expect(rejected.statusCode).toBe(403);

    const started = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/draw`,
      payload: { name: "Ana" }
    });
    expect(started.statusCode).toBe(200);
    expect(started.json().status).toBe("started");

    const tooLate = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Mia" }
    });
    expect(tooLate.statusCode).toBe(404);
    await app.close();
  });

  it("returns only the requesting participant's assigned recipient", async () => {
    const app = buildApp({ dbPath: ":memory:" });
    const created = await app.inject({
      method: "POST",
      url: "/api/rooms",
      payload: { name: "Ana" }
    });
    const room = created.json();
    await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Leo" }
    });
    await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Sam" }
    });

    await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/draw`,
      payload: { name: "Ana" }
    });

    const result = await app.inject({
      method: "GET",
      url: `/api/rooms/${room.code}/results/Ana`
    });
    expect(result.statusCode).toBe(200);
    expect(result.json().recipient).toBeDefined();
    expect(result.json().recipient).not.toBe("Ana");

    const unknown = await app.inject({
      method: "GET",
      url: `/api/rooms/${room.code}/results/Mia`
    });
    expect(unknown.statusCode).toBe(404);
    await app.close();
  });

  it("rejects joins to a full room", async () => {
    const app = buildApp({ dbPath: ":memory:" });
    const created = await app.inject({
      method: "POST",
      url: "/api/rooms",
      payload: { name: "Participant 1" }
    });
    const room = created.json();
    for (let index = 2; index <= 50; index += 1) {
      await app.inject({
        method: "POST",
        url: `/api/rooms/${room.code}/join`,
        payload: { name: `Participant ${index}` }
      });
    }
    const rejected = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Participant 51" }
    });
    expect(rejected.statusCode).toBe(409);
    expect(rejected.json()).toEqual({ error: "This room is full" });
    await app.close();
  });

  it("rejects joins to expired rooms", async () => {
    let now = 1_000;
    const app = buildApp({ dbPath: ":memory:", now: () => now });
    const created = await app.inject({
      method: "POST",
      url: "/api/rooms",
      payload: { name: "Ana" }
    });
    const room = created.json();
    now += 5 * 24 * 60 * 60 * 1000;
    const rejected = await app.inject({
      method: "POST",
      url: `/api/rooms/${room.code}/join`,
      payload: { name: "Leo" }
    });
    expect(rejected.statusCode).toBe(404);
    expect(rejected.json()).toEqual({ error: "This room has expired" });
    await app.close();
  });
});
