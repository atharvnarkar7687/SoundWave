import { Music2, X } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { formatTime } from "../utils/time";

export default function QueuePanel({ isOpen, onClose }) {
  const { queue, currentIndex, currentSong, isPlaying, playSong } = usePlayer();

  if (!isOpen) return null;

  const played = queue.slice(0, currentIndex);
  const upNext = queue.slice(currentIndex + 1);

  function jumpTo(song) {
    playSong(song, queue);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close queue"
      />

      {/* Sliding panel */}
      <div
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[360px] flex-col border-l border-[var(--border-color)] bg-[var(--bg-color)]/98 shadow-[var(--glass-shadow)] backdrop-blur-2xl animate-slide-in-right"
        role="dialog"
        aria-modal="true"
        aria-label="Playback queue"
      >
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-color)] px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-[var(--text-main)]">Queue</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {queue.length} {queue.length === 1 ? "song" : "songs"} ·{" "}
              position {currentIndex + 1}
            </p>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close queue"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Body ─────────────────────────────────────────────────────────── */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 pb-44">

          {/* Empty state */}
          {queue.length === 0 && (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <div className="grid h-20 w-20 place-items-center rounded-full border border-[var(--border-color)] bg-[var(--elevated-bg)]">
                <Music2 size={36} className="text-[var(--text-muted)] opacity-50" />
              </div>
              <p className="text-base font-black text-[var(--text-main)]">Queue is empty</p>
              <p className="text-sm text-[var(--text-muted)]">
                Play a song to start building your queue
              </p>
            </div>
          )}

          {/* Now Playing */}
          {currentSong && (
            <section>
              <p className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-[var(--accent)]">
                Now Playing
              </p>
              <QueueRow
                song={currentSong}
                isCurrent
                isActivePlaying={isPlaying}
                onPlay={() => {}}
              />
            </section>
          )}

          {/* Up Next */}
          {upNext.length > 0 && (
            <section>
              <p className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-[var(--text-muted)]">
                Up Next
                <span className="ml-2 rounded-full bg-[var(--elevated-bg)] px-2 py-0.5 text-[10px] font-bold">
                  {upNext.length}
                </span>
              </p>
              <div className="space-y-0.5">
                {upNext.map((song, i) => (
                  <QueueRow
                    key={`${song.id}-${i}`}
                    song={song}
                    position={currentIndex + 2 + i}
                    onPlay={() => jumpTo(song)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* History */}
          {played.length > 0 && (
            <section>
              <p className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-[var(--text-muted)] opacity-50">
                History
                <span className="ml-2 rounded-full bg-[var(--elevated-bg)] px-2 py-0.5 text-[10px] font-bold">
                  {played.length}
                </span>
              </p>
              <div className="space-y-0.5 opacity-45">
                {played.map((song, i) => (
                  <QueueRow
                    key={`${song.id}-history-${i}`}
                    song={song}
                    position={i + 1}
                    onPlay={() => jumpTo(song)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

/* ── Individual queue row ──────────────────────────────────────────────── */
function QueueRow({ song, isCurrent = false, isActivePlaying = false, position, onPlay }) {
  return (
    <button
      className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition duration-150 hover:bg-[var(--elevated-hover)] active:scale-[0.99] ${
        isCurrent ? "bg-[var(--accent)]/10 ring-1 ring-[var(--accent)]/25" : ""
      }`}
      onClick={onPlay}
      disabled={isCurrent}
    >
      {/* Cover / position indicator */}
      <div className="relative h-11 w-11 shrink-0">
        <img
          className="h-full w-full rounded-xl object-cover shadow-md"
          src={song.cover}
          alt=""
        />
        {/* Equalizer bars overlay for current + playing */}
        {isCurrent && isActivePlaying && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
            <span className="flex h-3 items-end gap-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-0.5 rounded-full bg-[var(--accent)]"
                  style={{
                    height: "100%",
                    animation: "equalizer 0.9s ease-in-out infinite",
                    animationDelay: `${i * 0.12}s`,
                  }}
                />
              ))}
            </span>
          </div>
        )}
        {/* Paused indicator */}
        {isCurrent && !isActivePlaying && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
            <span className="text-[8px] font-black text-white">⏸</span>
          </div>
        )}
        {/* Position number for non-current */}
        {!isCurrent && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 opacity-0 transition group-hover:opacity-100">
            <span className="text-[10px] font-black text-white">
              {position ?? "▶"}
            </span>
          </div>
        )}
      </div>

      {/* Song info */}
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-bold leading-tight ${
            isCurrent ? "text-[var(--accent)]" : "text-[var(--text-main)]"
          }`}
        >
          {song.title}
        </p>
        <p className="truncate text-xs text-[var(--text-muted)]">{song.artist}</p>
      </div>

      {/* Right side */}
      {isCurrent ? (
        <span
          className={`shrink-0 text-[10px] font-black uppercase tracking-wide ${
            isActivePlaying ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
          }`}
        >
          {isActivePlaying ? "Live" : "Paused"}
        </span>
      ) : (
        <span className="shrink-0 text-xs tabular-nums text-[var(--text-muted)] opacity-0 transition group-hover:opacity-100">
          {formatTime(song.duration)}
        </span>
      )}
    </button>
  );
}
