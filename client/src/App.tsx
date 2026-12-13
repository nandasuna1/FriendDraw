import { useEffect, useState } from "react";

export function App() {
  const [health, setHealth] = useState("");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((data: { status: string }) => setHealth(data.status))
      .catch(() => setHealth("unavailable"));
  }, []);

  return (
    <main>
      <h1>FriendDraw</h1>
      <button type="button">Create a draw</button>
      <button type="button">Enter a room code</button>
      <small>Health: {health}</small>
    </main>
  );
}
