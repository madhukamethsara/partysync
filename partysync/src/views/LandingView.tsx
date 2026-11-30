import type { FormEvent } from "react";

type ConnectionStatus = "connecting" | "connected" | "disconnected";

type Props = {
  name: string;
  joinCode: string;
  loading: boolean;
  status: ConnectionStatus;
  onNameChange: (value: string) => void;
  onJoinCodeChange: (value: string) => void;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
  onJoin: (event: FormEvent<HTMLFormElement>) => void;
};

export default function LandingView({
  name,
  joinCode,
  loading,
  status,
  onNameChange,
  onJoinCodeChange,
  onCreate,
  onJoin,
}: Props) {
  const canSubmit = status === "connected" && !loading && Boolean(name.trim());

  return (
    <section className="welcome-card">
      <div className="welcome-head">
        <p className="section-kicker">Get started</p>
        <h2>Start Singing Together</h2>
        <p className="welcome-copy">
          Pick a name, create a room, or join friends with a code.
        </p>
      </div>

      <div className="field">
        <label htmlFor="nickname">Your Name</label>
        <input
          id="nickname"
          type="text"
          placeholder="Enter your name"
          value={name}
          maxLength={24}
          autoComplete="nickname"
          onChange={(event) => onNameChange(event.target.value)}
        />
      </div>

      <div className="action-grid">
        <form className="action-card action-card-primary" onSubmit={onCreate}>
          <div className="action-card-body">
            <p className="action-kicker">Host</p>
            <h3>Create Party</h3>
            <p>Start a new karaoke room and invite friends.</p>
          </div>
          <button type="submit" disabled={!canSubmit} aria-busy={loading}>
            {loading ? "Creating party..." : "Create Party"}
          </button>
        </form>

        <form className="action-card" onSubmit={onJoin}>
          <div className="action-card-body">
            <p className="action-kicker">Guest</p>
            <h3>Join Party</h3>
            <p>Have a room code? Jump into the party.</p>
          </div>
          <input
            type="text"
            placeholder="Enter room code"
            aria-label="Room code"
            value={joinCode}
            maxLength={6}
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(event) => onJoinCodeChange(event.target.value.toUpperCase())}
          />
          <button
            type="submit"
            className="button-secondary"
            disabled={!canSubmit || !joinCode.trim()}
            aria-busy={loading}
          >
            {loading ? "Joining party..." : "Join Party"}
          </button>
        </form>
      </div>
    </section>
  );
}
