import { useEffect, useState, type FormEvent } from "react";
import type { PlaybackState, Room } from "./shared/protocol";
import { socket } from "./socket";
import { useServerClock } from "./hooks/useServerClock";
import { applyPlayback, inviteRoomCode, mergeRoom } from "./utils/playback";
import { extractYoutubeId } from "./utils/youtube";
import LandingView from "./views/LandingView";
import RoomView from "./views/RoomView";
import "./App.css";

type ConnectionStatus = "connecting" | "connected" | "disconnected";

function App() {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState(() => inviteRoomCode(window.location.search));
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [playerVersion, setPlayerVersion] = useState(0);
  const { offsetMs, refresh: refreshClock } = useServerClock(socket);

  function onPlayback(playback: PlaybackState) {
    setRoom((current) => applyPlayback(current, playback));
  }

  useEffect(() => {
    function onConnect() {
      setStatus("connected");
      setError("");
    }

    function onDisconnect() {
      setStatus("disconnected");
      setRoom(null);
      setLoading(false);
      setError("Connection lost. Please create or join a party again.");
    }

    function onConnectError() {
      setStatus("disconnected");
      setError("Unable to connect to the backend.");
    }

    function onRoomUpdated(updatedRoom: Room) {
      setRoom((current) => mergeRoom(current, updatedRoom));
    }

    function onPlaybackUpdated(playback: PlaybackState) {
      setRoom((current) => applyPlayback(current, playback));
    }

    function onRoomClosed(data: { message: string }) {
      setRoom(null);
      setNotice(data.message);
      setLoading(false);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("room:updated", onRoomUpdated);
    socket.on("playback:updated", onPlaybackUpdated);
    socket.on("room:closed", onRoomClosed);

    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("room:updated", onRoomUpdated);
      socket.off("playback:updated", onPlaybackUpdated);
      socket.off("room:closed", onRoomClosed);
      socket.disconnect();
    };
  }, []);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await socket.timeout(5000).emitWithAck("room:create", {
        name: name.trim(),
      });

      if (!response.success) {
        setError(response.message);
        return;
      }

      setRoom(response.room);
    } catch {
      setError("Server did not respond. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleChangeSong(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isHost) {
      setError("Only the host can change the song.");
      return;
    }

    const videoId = extractYoutubeId(videoUrl);

    if (!videoId) {
      setError("Please enter a valid YouTube video URL.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await socket.timeout(5000).emitWithAck("video:change", {
        videoId,
      });

      if (!response.success) {
        setError(response.message || "Could not change song.");
        return;
      }

      setVideoUrl("");
      if (room?.videoId === videoId) setPlayerVersion((version) => version + 1);
      setNotice("New karaoke song shared!");
    } catch {
      setError("Failed to update the song.");
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !joinCode.trim()) {
      setError("Enter your name and room code.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await socket.timeout(5000).emitWithAck("room:join", {
        name: name.trim(),
        code: joinCode.trim().toUpperCase(),
      });

      if (!response.success) {
        setError(response.message);
        return;
      }

      setRoom(response.room);
    } catch {
      setError("Could not join. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLeave() {
    setLoading(true);
    setError("");

    try {
      await socket.timeout(5000).emitWithAck("room:leave");
      setRoom(null);
      setNotice("You left the party.");
    } catch {
      setError("Could not leave the party.");
    } finally {
      setLoading(false);
    }
  }

  const isHost = room !== null && room.hostId === socket.id;

  const inviteUrl = new URL(window.location.pathname, window.location.origin);
  if (room) inviteUrl.searchParams.set("room", room.code);

  async function copyInvite(value: string, label: string) {
    setError("");
    setNotice("");
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${label} copied!`);
    } catch {
      setError(
        "Could not copy. Select and copy the invite link below, or share the room code.",
      );
    }
  }

  return (
    <main className="app">
      <div className="app-bg" aria-hidden="true" />
      <div className="container">
        <header className="header">
          <p className="eyebrow">LIVE KARAOKE, TOGETHER</p>
          <h1>
            <span className="brand-mark" aria-hidden="true">♪</span> PartySync
          </h1>
          <p className="subtitle">
            One Song. Many Screens. Everyone Sings.
          </p>
          <div className={`status ${status}`} role="status" aria-live="polite">
            <span className="status-dot" aria-hidden="true" />
            Backend {status}
          </div>
        </header>

        {error && !room && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}

        {notice && !room && (
          <div className="alert notice" role="status">
            {notice}
          </div>
        )}

        {!room ? (
          <LandingView
            name={name}
            joinCode={joinCode}
            loading={loading}
            status={status}
            onNameChange={setName}
            onJoinCodeChange={setJoinCode}
            onCreate={handleCreate}
            onJoin={handleJoin}
          />
        ) : (
          <RoomView
            room={room}
            isHost={isHost}
            status={status}
            loading={loading}
            error={error}
            notice={notice}
            videoUrl={videoUrl}
            playerVersion={playerVersion}
            inviteUrl={inviteUrl.href}
            socket={socket}
            clockOffset={offsetMs}
            refreshClock={refreshClock}
            onPlayback={onPlayback}
            onCopyInvite={copyInvite}
            onVideoUrlChange={setVideoUrl}
            onChangeSong={handleChangeSong}
            onLeave={handleLeave}
          />
        )}
      </div>
    </main>
  );
}

export default App;
