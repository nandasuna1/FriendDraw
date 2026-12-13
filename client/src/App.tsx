import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";

type Participant = { name: string };
type Room = {
  code: string;
  creatorName: string;
  status: "waiting" | "started";
  participants: Participant[];
};

type View = "home" | "create" | "join" | "waiting";

export function App() {
  const [health, setHealth] = useState("");
  const [view, setView] = useState<View>("home");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [recipient, setRecipient] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((data: { status: string }) => setHealth(data.status))
      .catch(() => setHealth("unavailable"));
  }, []);

  useEffect(() => {
    if (view !== "waiting" || !room) return;
    const events = new EventSource(`/api/rooms/${room.code}/events`);
    events.onmessage = (event) => {
      setRoom(JSON.parse(event.data) as Room);
    };
    return () => events.close();
  }, [room?.code, view]);

  useEffect(() => {
    if (view !== "waiting" || room?.status !== "started" || !name) return;
    fetch(`/api/rooms/${room.code}/results/${encodeURIComponent(name)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load result");
        return response.json() as Promise<{ recipient: string }>;
      })
      .then((data) => setRecipient(data.recipient))
      .catch(() => setError("Could not load your result"));
  }, [room?.code, room?.status, name, view]);

  async function createRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    if (!response.ok) {
      setError("Enter a name");
      return;
    }
    setRoom(await response.json() as Room);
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
      setError(body.error ?? "Could not join the room");
      return;
    }
    setRoom(await response.json() as Room);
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
    <main className="app">
      <h1>FriendDraw</h1>
      {view === "home" && (
        <div className="actions">
          <button type="button" onClick={() => setView("create")}>Create a draw</button>
          <button type="button" onClick={() => setView("join")}>Enter a room code</button>
        </div>
      )}
      {view === "create" && (
        <form onSubmit={createRoom}>
          <label htmlFor="create-name">Your name</label>
          <input id="create-name" value={name} onChange={(event) => setName(event.target.value)} />
          {error && <p role="alert">{error}</p>}
          <button type="submit">Create room</button>
        </form>
      )}
      {view === "join" && (
        <form onSubmit={joinRoom}>
          <label htmlFor="room-code">Room code</label>
          <input id="room-code" value={code} onChange={(event) => setCode(event.target.value)} />
          <label htmlFor="join-name">Your name</label>
          <input id="join-name" value={name} onChange={(event) => setName(event.target.value)} />
          {error && <p role="alert">{error}</p>}
          <button type="submit">Join room</button>
        </form>
      )}
      {view === "waiting" && room && (
        <section className="waiting-room">
          <h2>Waiting room</h2>
          <p>Room code: <strong>{room.code}</strong></p>
          <div className="participants" aria-label="Participants">
            {room.participants.map((participant) => (
              <div className="participant" key={participant.name}>
                <span>{participant.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
                <small>{participant.name}</small>
              </div>
            ))}
          </div>
          {room.status === "waiting" && room.creatorName === name && (
            <button
              type="button"
              disabled={room.participants.length < 3}
              onClick={startDraw}
            >
              Start draw
            </button>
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
