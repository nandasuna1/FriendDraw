import Database from "better-sqlite3";

export type RoomParticipant = {
  name: string;
};

export type Room = {
  code: string;
  creatorName: string;
  status: "waiting" | "started";
  participants: RoomParticipant[];
};

export type StartDrawResult =
  | { ok: true; room: Room }
  | { ok: false; reason: "room-not-found" | "not-creator" | "too-few-participants" | "already-started" };

const roomLifetimeMs = 5 * 24 * 60 * 60 * 1000;

export class RoomStore {
  private readonly db: Database.Database;
  private readonly now: () => number;

  constructor(
    filename = ":memory:",
    log?: (event: string, fields?: Record<string, unknown>) => void,
    now: () => number = Date.now
  ) {
    this.db = new Database(filename);
    this.log = log;
    this.now = now;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS rooms (
        code TEXT PRIMARY KEY,
        creator_name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'waiting',
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS participants (
        room_code TEXT NOT NULL,
        name TEXT NOT NULL,
        recipient_name TEXT,
        PRIMARY KEY (room_code, name),
        FOREIGN KEY (room_code) REFERENCES rooms(code)
      );
    `);
  }

  private log?: (event: string, fields?: Record<string, unknown>) => void;

  createRoom(creatorName: string): Room {
    const code = this.generateCode();
    this.db.prepare(
      "INSERT INTO rooms (code, creator_name, status, created_at) VALUES (?, ?, 'waiting', ?)"
    ).run(code, creatorName, this.now());
    this.db.prepare(
      "INSERT INTO participants (room_code, name) VALUES (?, ?)"
    ).run(code, creatorName);
    this.log?.("room created", { code, creatorName });
    return this.getRoom(code)!;
  }

  joinRoom(code: string, name: string):
    | { ok: true; room: Room }
    | { ok: false; reason: "room-not-found" | "room-started" | "name-taken" | "room-full" | "room-expired" } {
    const room = this.db.prepare(
      "SELECT code, creator_name AS creatorName, status, created_at AS createdAt FROM rooms WHERE code = ?"
    ).get(code.toUpperCase()) as
      | { code: string; creatorName: string; status: "waiting" | "started"; createdAt: number }
      | undefined;

    if (!room) return { ok: false, reason: "room-not-found" };
    if (this.now() - room.createdAt >= roomLifetimeMs) {
      this.deleteRoom(room.code);
      this.log?.("room expired", { code: room.code });
      return { ok: false, reason: "room-expired" };
    }
    if (room.status !== "waiting") return { ok: false, reason: "room-started" };

    const existing = this.db.prepare(
      "SELECT name FROM participants WHERE room_code = ? AND name = ? COLLATE NOCASE"
    ).get(room.code, name);
    if (existing) {
      this.log?.("room join rejected", { code: room.code, reason: "name-taken" });
      return { ok: false, reason: "name-taken" };
    }
    const participantCount = this.db.prepare(
      "SELECT COUNT(*) AS count FROM participants WHERE room_code = ?"
    ).get(room.code) as { count: number };
    if (participantCount.count >= 50) {
      this.log?.("room join rejected", { code: room.code, reason: "room-full" });
      return { ok: false, reason: "room-full" };
    }

    this.db.prepare(
      "INSERT INTO participants (room_code, name) VALUES (?, ?)"
    ).run(room.code, name);
    this.log?.("room joined", { code: room.code, name });
    return { ok: true, room: this.getRoom(room.code)! };
  }

  getRoom(code: string): Room | undefined {
    const room = this.db.prepare(
      "SELECT code, creator_name AS creatorName, status, created_at AS createdAt FROM rooms WHERE code = ?"
    ).get(code.toUpperCase()) as
      | { code: string; creatorName: string; status: "waiting" | "started"; createdAt: number }
      | undefined;
    if (!room) return undefined;
    if (this.now() - room.createdAt >= roomLifetimeMs) {
      this.deleteRoom(room.code);
      this.log?.("room expired", { code: room.code });
      return undefined;
    }

    const participants = this.db.prepare(
      "SELECT name FROM participants WHERE room_code = ? ORDER BY rowid"
    ).all(room.code) as RoomParticipant[];
    this.log?.("room list read", { code: room.code });
    return { ...room, participants };
  }

  startDraw(code: string, creatorName: string): StartDrawResult {
    const room = this.getRoom(code);
    if (!room) return { ok: false, reason: "room-not-found" };
    if (room.status === "started") return { ok: false, reason: "already-started" };
    if (room.creatorName !== creatorName) return { ok: false, reason: "not-creator" };
    if (room.participants.length < 3) return { ok: false, reason: "too-few-participants" };

    const names = room.participants.map((participant) => participant.name);
    const recipients = this.assignRecipients(names);
    const update = this.db.prepare(
      "UPDATE participants SET recipient_name = ? WHERE room_code = ? AND name = ?"
    );
    const transaction = this.db.transaction(() => {
      names.forEach((name, index) => update.run(recipients[index], room.code, name));
      this.db.prepare("UPDATE rooms SET status = 'started' WHERE code = ?").run(room.code);
    });
    transaction();
    this.log?.("draw started", { code: room.code, participantCount: names.length });
    return { ok: true, room: this.getRoom(room.code)! };
  }

  getRecipient(code: string, participantName: string): string | undefined {
    const row = this.db.prepare(
      "SELECT recipient_name AS recipientName FROM participants WHERE room_code = ? AND name = ? COLLATE NOCASE"
    ).get(code.toUpperCase(), participantName) as { recipientName: string | null } | undefined;
    return row?.recipientName ?? undefined;
  }

  close(): void {
    this.db.close();
  }

  private deleteRoom(code: string): void {
    const transaction = this.db.transaction(() => {
      this.db.prepare("DELETE FROM participants WHERE room_code = ?").run(code);
      this.db.prepare("DELETE FROM rooms WHERE code = ?").run(code);
    });
    transaction();
  }

  private generateCode(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    do {
      code = Array.from({ length: 6 }, () =>
        alphabet[Math.floor(Math.random() * alphabet.length)]
      ).join("");
    } while (this.db.prepare("SELECT 1 FROM rooms WHERE code = ?").get(code));
    return code;
  }

  private assignRecipients(names: string[]): string[] {
    if (names.length < 2) return [];
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const recipients = [...names];
      for (let index = recipients.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [recipients[index], recipients[swapIndex]] = [recipients[swapIndex], recipients[index]];
      }
      if (names.every((name, index) => name !== recipients[index])) return recipients;
    }
    return names.map((_, index) => names[(index + 1) % names.length]);
  }
}
