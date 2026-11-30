type Props = {
  isHost: boolean;
};

export default function RoomHeader({ isHost }: Props) {
  return (
    <div className="room-header">
      <div>
        <span className={`role-label ${isHost ? "host" : "guest"}`}>
          {isHost ? "Party Host" : "Guest"}
        </span>
        <h2>Karaoke Party</h2>
        <p className="muted room-subtitle">
          {isHost
            ? "Lead the song, control playback, and invite your crew."
            : "You are in the room. Join playback when you are ready."}
        </p>
      </div>
    </div>
  );
}
