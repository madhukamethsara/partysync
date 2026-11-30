type Props = {
  inviteUrl: string;
  roomCode: string;
  onCopy: (value: string, label: string) => void;
};

export default function InvitePanel({ inviteUrl, roomCode, onCopy }: Props) {
  return (
    <section className="panel invite-panel" aria-labelledby="invite-heading">
      <div className="panel-head">
        <p className="section-kicker">Invite friends</p>
        <h3 id="invite-heading">Share this room</h3>
      </div>

      <div className="room-code" aria-label="Room code display">
        {roomCode}
      </div>

      <div className="invite-actions">
        <button onClick={() => void onCopy(inviteUrl, "Invite link")}>
          Copy Invite Link
        </button>
        <button
          className="copy-btn"
          onClick={() => void onCopy(roomCode, "Room code")}
        >
          Copy Room Code
        </button>
      </div>

      <div className="invite-link">
        <label htmlFor="invite-link">Invite link</label>
        <input
          id="invite-link"
          type="text"
          readOnly
          value={inviteUrl}
          onFocus={(event) => event.currentTarget.select()}
        />
      </div>
    </section>
  );
}
