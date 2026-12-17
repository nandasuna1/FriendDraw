import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import "./styles/tokens.css";
import "./App.css";

type Participant = { name: string };
type Room = {
  code: string;
  creatorName: string;
  status: "waiting" | "started";
  participants: Participant[];
};

type View = "home" | "create" | "join" | "waiting";
type BrowserMemory = {
  roomCode: string;
  participantName: string;
  recipient?: string;
};
type ParticipantStyle = CSSProperties & {
  "--ball-x": string;
  "--ball-y": string;
  "--drift-x": string;
  "--drift-y": string;
  "--drift-duration": string;
  "--drift-delay": string;
};

const browserMemoryKey = "frienddraw.browser-memory";

function getParticipantStyle(name: string): ParticipantStyle {
  let hash = 0;
  for (const character of name.toLowerCase()) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  const byte = (shift: number) => (hash >>> shift) & 0xff;
  const drift = (value: number) => `${value % 25 - 12}px`;

  return {
    "--ball-x": `${25 + byte(0) % 51}%`,
    "--ball-y": `${20 + byte(8) % 45}%`,
    "--drift-x": drift(byte(16)),
    "--drift-y": drift(byte(24)),
    "--drift-duration": `${18 + byte(0) % 15}s`,
    "--drift-delay": `-${byte(8) % 18}s`
  };
}

function readBrowserMemory(): BrowserMemory | null {
  const saved = sessionStorage.getItem(browserMemoryKey) ?? localStorage.getItem(browserMemoryKey);
  if (!saved) return null;
  try {
    const value = JSON.parse(saved) as Partial<BrowserMemory>;
    if (!value.roomCode || !value.participantName) return null;
    return {
      roomCode: value.roomCode,
      participantName: value.participantName,
      recipient: value.recipient
    };
  } catch {
    return null;
  }
}

function writeBrowserMemory(memory: BrowserMemory) {
  const serialized = JSON.stringify(memory);
  sessionStorage.setItem(browserMemoryKey, serialized);
  localStorage.setItem(browserMemoryKey, serialized);
}

function clearBrowserMemory() {
  sessionStorage.removeItem(browserMemoryKey);
  localStorage.removeItem(browserMemoryKey);
}

export function App() {
  const [health, setHealth] = useState("");
  const [view, setView] = useState<View>("home");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState<"name" | "code" | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [revealedParticipant, setRevealedParticipant] = useState<string | null>(null);
  const [recipient, setRecipient] = useState("");
  const [copied, setCopied] = useState(false);
  const participantNames = useRef<Set<string>>(new Set());
  const revealTimeout = useRef<number | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((data: { status: string }) => setHealth(data.status))
      .catch(() => setHealth("unavailable"));
  }, []);

  useEffect(() => {
    const memory = readBrowserMemory();
    if (!memory) return;
    fetch(`/api/rooms/${memory.roomCode}`)
      .then((response) => {
        if (!response.ok) throw new Error("Room not found");
        return response.json() as Promise<Room>;
      })
      .then((restoredRoom) => {
        const isParticipant = restoredRoom.participants.some(
          (participant) => participant.name.toLowerCase() === memory.participantName.toLowerCase()
        );
        if (!isParticipant) {
          clearBrowserMemory();
          return;
        }
        setRoom(restoredRoom);
        setName(memory.participantName);
        setCode(memory.roomCode);
        setRecipient(memory.recipient ?? "");
        setView("waiting");
      })
      .catch(() => clearBrowserMemory());
  }, []);

  useEffect(() => {
    if (view !== "waiting" || !room) return;
    participantNames.current = new Set(
      room.participants.map((participant) => participant.name.toLowerCase())
    );
    setAnnouncement("");
    const events = new EventSource(`/api/rooms/${room.code}/events`);
    events.onmessage = (event) => {
      const updatedRoom = JSON.parse(event.data) as Room;
      const joinedNames = updatedRoom.participants
        .map((participant) => participant.name)
        .filter((participantName) => !participantNames.current.has(participantName.toLowerCase()));
      participantNames.current = new Set(
        updatedRoom.participants.map((participant) => participant.name.toLowerCase())
      );
      if (joinedNames.length > 0) setAnnouncement(`${joinedNames.join(", ")} joined`);
      setRoom(updatedRoom);
    };
    return () => events.close();
  }, [room?.code, view]);

  useEffect(() => () => {
    if (revealTimeout.current !== null) window.clearTimeout(revealTimeout.current);
  }, []);

  useEffect(() => {
    if (view !== "waiting" || room?.status !== "started" || !name) return;
    fetch(`/api/rooms/${room.code}/results/${encodeURIComponent(name)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load result");
        return response.json() as Promise<{ recipient: string }>;
      })
      .then((data) => {
        setRecipient(data.recipient);
        writeBrowserMemory({
          roomCode: room.code,
          participantName: name,
          recipient: data.recipient
        });
      })
      .catch(() => setError("Could not load your result"));
  }, [room?.code, room?.status, name, view]);

  function clearFieldError(field: "name" | "code") {
    if (fieldError !== field) return;
    setFieldError(null);
    setError("");
  }

  function revealParticipantName(participantName: string) {
    setRevealedParticipant(participantName);
    if (revealTimeout.current !== null) window.clearTimeout(revealTimeout.current);
    revealTimeout.current = window.setTimeout(() => {
      setRevealedParticipant((current) => current === participantName ? null : current);
      revealTimeout.current = null;
    }, 2200);
  }

  async function createRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldError(null);
    const response = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (!response.ok) {
      setError("Enter a name");
      setFieldError("name");
      return;
    }
    const createdRoom = await response.json() as Room;
    setRoom(createdRoom);
    writeBrowserMemory({ roomCode: createdRoom.code, participantName: name });
    setView("waiting");
  }

  async function joinRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch(`/api/rooms/${code.trim().toUpperCase()}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (!response.ok) {
      const body = await response.json() as { error?: string };
      const message = body.error ?? "Could not join the room";
      setError(message);
      setFieldError(message === "That name is taken" ? "name" : "code");
      return;
    }
    const joinedRoom = await response.json() as Room;
    setRoom(joinedRoom);
    writeBrowserMemory({ roomCode: joinedRoom.code, participantName: name });
    setView("waiting");
  }

  async function startDraw() {
    if (!room) return;
    setError("");
    const response = await fetch(`/api/rooms/${room.code}/draw`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (!response.ok) {
      const body = await response.json() as { error?: string };
      setError(body.error ?? "Could not start the draw");
      return;
    }
    setRoom(await response.json() as Room);
  }

  async function copyRecipient() {
    if (!recipient) return;
    try {
      await navigator.clipboard.writeText(recipient);
    } catch {
      const input = document.createElement("textarea");
      input.value = recipient;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
  }

  return (
    <main className={`app${view === "home" ? " app-home" : ""}`}>
      <h1>FriendDraw</h1>
      {view === "home" && (
        <>
          <p className="home-tagline">A simple way to draw names with friends.</p>
          <div className="actions">
            <button className="button-primary" type="button" onClick={() => setView("create")}>
              Create a draw
            </button>
            <button className="button-secondary" type="button" onClick={() => setView("join")}>
              Enter a room code
            </button>
          </div>
        </>
      )}
      {view === "create" && (
        <form onSubmit={createRoom}>
          <label htmlFor="create-name">Your name</label>
          <input
            id="create-name"
            value={name}
            aria-invalid={fieldError === "name"}
            aria-describedby={fieldError === "name" ? "create-name-error" : undefined}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
          />
          {fieldError === "name" && <p className="field-error" id="create-name-error" role="alert">{error}</p>}
          <button className="button-primary" type="submit">Create room</button>
        </form>
      )}
      {view === "join" && (
        <form onSubmit={joinRoom}>
          <label htmlFor="room-code">Room code</label>
          <input
            id="room-code"
            value={code}
            aria-invalid={fieldError === "code"}
            aria-describedby={fieldError === "code" ? "room-code-error" : undefined}
            onChange={(event) => {
              setCode(event.target.value);
              clearFieldError("code");
            }}
          />
          {fieldError === "code" && <p className="field-error" id="room-code-error" role="alert">{error}</p>}
          <label htmlFor="join-name">Your name</label>
          <input
            id="join-name"
            value={name}
            aria-invalid={fieldError === "name"}
            aria-describedby={fieldError === "name" ? "join-name-error" : undefined}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
          />
          {fieldError === "name" && <p className="field-error" id="join-name-error" role="alert">{error}</p>}
          <button className="button-primary" type="submit">Join room</button>
        </form>
      )}
      {view === "waiting" && room && (
        <section className="waiting-room">
          {room.status === "waiting" && (
            <>
              <header className="waiting-room-header">
                <h2>Waiting room</h2>
                <p>Room code: <strong>{room.code}</strong></p>
                <p>{room.participants.length} people</p>
              </header>
              <div
                className={`participants-stage ${
                  room.participants.length > 25
                    ? "participants-small"
                    : room.participants.length > 10
                      ? "participants-medium"
                      : ""
                }`}
                aria-label="Participants"
              >
                {room.participants.map((participant) => {
                  const style = getParticipantStyle(participant.name);
                  const isSelf = participant.name.toLowerCase() === name.toLowerCase();
                  const tooltipLeft = Number.parseInt(style["--ball-x"], 10) > 58;
                  return (
                    <button
                      className={`participant${isSelf ? " participant-self" : ""}${tooltipLeft ? " participant-tooltip-left" : ""}`}
                      key={participant.name}
                      style={style}
                      type="button"
                      aria-label={`Show name: ${participant.name}`}
                      onClick={() => revealParticipantName(participant.name)}
                    >
                      <span className="participant-ball">
                        {participant.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}
                      </span>
                      <span
                        className={`participant-name${revealedParticipant === participant.name ? " participant-name-visible" : ""}`}
                        aria-hidden="true"
                      >
                        {participant.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <ul className="visually-hidden" aria-label="All participant names">
                {room.participants.map((participant) => <li key={participant.name}>{participant.name}</li>)}
              </ul>
              <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
                {announcement}
              </p>
            </>
          )}
          {room.status === "waiting" && room.creatorName === name && (
            <div className="start-draw-controls">
              {room.participants.length < 3 && (
                <p className="start-draw-explanation">
                  Add {3 - room.participants.length} more {3 - room.participants.length === 1 ? "person" : "people"} to start.
                </p>
              )}
              <button
                className="button-primary start-draw-button"
                type="button"
                disabled={room.participants.length < 3}
                onClick={startDraw}
              >
                Start draw
              </button>
            </div>
          )}
          {room.status === "started" && (
            <section className="result" aria-label="Your result">
              <p role="status">Draw started</p>
              <h3>You got</h3>
              <strong className="recipient">{recipient}</strong>
              <button type="button" onClick={copyRecipient} disabled={!recipient}>
                {copied ? "Copied" : "Copy"}
              </button>
              <p className="save-warning" role="alert">
                Save this result now. It may be lost if you close or refresh this browser.
              </p>
            </section>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
      )}
      <small>Health: {health}</small>
    </main>
  );
}
