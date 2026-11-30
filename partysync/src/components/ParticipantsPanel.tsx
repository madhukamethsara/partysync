import type { Participant } from "../shared/protocol";

type Props = {
  participants: Participant[];
};

export default function ParticipantsPanel({ participants }: Props) {
  return (
    <section className="panel participants-panel" aria-labelledby="participants-heading">
      <div className="panel-head participants-head">
        <div>
          <p className="section-kicker">In the room</p>
          <h3 id="participants-heading">Party Members ({participants.length})</h3>
        </div>
      </div>
      <div className="participants">
        <ul>
          {participants.map((person) => (
            <li key={person.id}>
              <span className="participant-name">{person.name}</span>
              <span className="member-role">
                {person.role === "host" ? "Host" : "Guest"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
