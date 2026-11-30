import type { FormEvent } from "react";

type Props = {
  videoUrl: string;
  loading: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function SongPanel({
  videoUrl,
  loading,
  disabled,
  onChange,
  onSubmit,
}: Props) {
  return (
    <section className="panel song-panel" aria-labelledby="song-heading">
      <div className="panel-head">
        <p className="section-kicker">Host controls</p>
        <h3 id="song-heading">Share a song</h3>
        <p className="muted">Paste a YouTube karaoke link to start or change the song.</p>
      </div>
      <form className="song-form" onSubmit={onSubmit}>
        <label htmlFor="video-url">YouTube karaoke URL</label>
        <div className="song-form-row">
          <input
            id="video-url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={videoUrl}
            onChange={(event) => onChange(event.target.value)}
            disabled={loading}
            required
          />
          <button type="submit" disabled={disabled}>
            {loading ? "Please wait..." : "Share Song"}
          </button>
        </div>
      </form>
    </section>
  );
}
