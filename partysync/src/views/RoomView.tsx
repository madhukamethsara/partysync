import type { FormEvent } from "react";
import type { PlaybackState, Room } from "../shared/protocol";
import type { PartySocket } from "../socket";
import KaraokePlayer from "../components/KaraokePlayer";
import InvitePanel from "../components/InvitePanel";
import SongPanel from "../components/SongPanel";
import ParticipantsPanel from "../components/ParticipantsPanel";
import RoomHeader from "../components/RoomHeader";

type Props = {
  room: Room;
  isHost: boolean;
  status: "connecting" | "connected" | "disconnected";
  loading: boolean;
  error: string;
  notice: string;
  videoUrl: string;
  playerVersion: number;
  inviteUrl: string;
  socket: PartySocket;
  clockOffset: number | null;
  refreshClock: () => Promise<void>;
  onPlayback: (playback: PlaybackState) => void;
  onCopyInvite: (value: string, label: string) => void;
  onVideoUrlChange: (value: string) => void;
  onChangeSong: (event: FormEvent<HTMLFormElement>) => void;
  onLeave: () => void;
};

export default function RoomView({
  room,
  isHost,
  status,
  loading,
  error,
  notice,
  videoUrl,
  playerVersion,
  inviteUrl,
  socket,
  clockOffset,
  refreshClock,
  onPlayback,
  onCopyInvite,
  onVideoUrlChange,
  onChangeSong,
  onLeave,
}: Props) {
  return (
    <section className="room-card">
      <RoomHeader isHost={isHost} />

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      {notice && (
        <p className="muted room-notice" role="status">
          {notice}
        </p>
      )}

      <div className="room-layout">
        <div className="room-main">
          <InvitePanel
            inviteUrl={inviteUrl}
            roomCode={room.code}
            onCopy={onCopyInvite}
          />

          {isHost && (
            <SongPanel
              videoUrl={videoUrl}
              loading={loading}
              disabled={loading || status !== "connected" || !videoUrl.trim()}
              onChange={onVideoUrlChange}
              onSubmit={onChangeSong}
            />
          )}

          <section className="panel playback-panel" aria-labelledby="playback-heading">
            <div className="panel-head playback-head">
              <div>
                <p className="section-kicker">Now playing</p>
                <h3 id="playback-heading">
                  {room.videoId ? "Shared song" : "Waiting for a song"}
                </h3>
              </div>
            </div>

            {room.videoId ? (
              <KaraokePlayer
                key={isHost ? `${room.code}:host:${room.videoId}:${playerVersion}` : `${room.code}:guest`}
                videoId={room.videoId}
                playback={room.playback}
                isHost={isHost}
                canPublish={!loading}
                socket={socket}
                clockOffset={clockOffset}
                refreshClock={refreshClock}
                onPlayback={onPlayback}
              />
            ) : (
              <div className="empty-playback">
                <p className="muted">
                  {isHost
                    ? "Share a YouTube karaoke song to get started."
                    : "Waiting for the host to choose a song."}
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="room-side">
          <ParticipantsPanel participants={room.participants} />
          <div className="panel leave-panel">
            <p className="muted leave-copy">
              {isHost ? "Ending the party closes the room for everyone." : "You can rejoin anytime with the room code."}
            </p>
            <button className="leave-btn" disabled={loading} onClick={onLeave}>
              {isHost ? "End Party" : "Leave Party"}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
