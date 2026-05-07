import { Heart, Lock, Pause, Play, Radio } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { formatTime } from "../utils/time";

export default function SongList({ title, songs, compact = false }) {
  const {
    currentSong,
    isPlaying,
    favorites,
    playSong,
    togglePlay,
    toggleFavorite
  } = usePlayer();

  function handlePlay(song) {
    if (!song.isPlayable || !song.url) return;
    if (currentSong?.id === song.id) {
      togglePlay();
    } else {
      playSong(song, songs);
    }
  }

  return (
    <section id={compact ? "favorites" : "library"} className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-black text-[var(--text-main)]">{title}</h2>
        <p className="text-sm text-[var(--text-muted)]">{songs.length} songs</p>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-[var(--border-color)] bg-[var(--elevated-bg)] backdrop-blur-xl">
        {songs.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="text-5xl">🎵</span>
            <p className="text-base font-bold text-[var(--text-main)]">No songs found</p>
            <p className="text-sm text-[var(--text-muted)]">Try a different search or filter.</p>
          </div>
        )}
        {songs.map((song, index) => {
          const isCurrent = currentSong?.id === song.id;
          const isFavorite = favorites.includes(song.id);
          const canPlay = song.isPlayable && song.url;

          return (
            <div
              key={song.id}
              className={`group grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-3 border-b border-[var(--border-color)] px-3 py-3 transition last:border-b-0 hover:bg-[var(--elevated-hover)] md:grid-cols-[52px_minmax(0,1fr)_130px_60px] ${
                isCurrent ? "song-row-active bg-[var(--accent)]/10" : ""
              }`}
            >
              <button
                className={`grid h-10 w-10 place-items-center rounded-full transition active:scale-95 ${
                  isCurrent
                    ? "bg-[var(--accent)] text-black"
                    : canPlay
                      ? "bg-[var(--border-color)] text-[var(--text-muted)] group-hover:bg-[var(--accent)] group-hover:text-black"
                      : "bg-[var(--border-color)] text-[var(--text-muted)] opacity-50"
                }`}
                onClick={() => handlePlay(song)}
                disabled={!canPlay}
                aria-label={canPlay ? `Play ${song.title}` : `${song.title} needs a licensed audio URL`}
              >
                {isCurrent && isPlaying ? (
                  <Pause size={18} fill="currentColor" />
                ) : isCurrent ? (
                  <Play size={18} fill="currentColor" />
                ) : !canPlay ? (
                  <Lock size={16} />
                ) : (
                  <span className="text-sm font-bold group-hover:hidden">{index + 1}</span>
                )}
                {!isCurrent && canPlay && <Play className="hidden group-hover:block" size={17} fill="currentColor" />}
              </button>

              <div className="flex min-w-0 items-center gap-3">
                <img
                  className={`rounded-xl object-cover shadow-md transition duration-300 ${
                    isCurrent ? "h-[52px] w-[52px] scale-105 ring-2 ring-emerald-400/60" : "h-12 w-12"
                  }`}
                  src={song.cover}
                  alt=""
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`truncate font-bold text-[var(--text-main)] ${isCurrent ? "text-[var(--accent)]" : ""}`}>{song.title}</p>
                    {isCurrent && isPlaying && <Equalizer />}
                  </div>
                  <p className="truncate text-sm text-[var(--text-muted)]">
                    {song.artist} - {song.album}
                  </p>
                  {isCurrent && (
                    <p className="text-xs font-semibold text-[var(--accent)]">
                      {isPlaying ? "▶ Now Playing" : "⏸ Paused"}
                    </p>
                  )}
                </div>
              </div>

              <p className="hidden truncate text-sm text-[var(--text-muted)] md:flex md:items-center md:gap-2">
                <Radio size={14} className={canPlay ? "text-[var(--accent)]" : "text-[var(--text-muted)] opacity-50"} />
                {canPlay ? "Playable audio" : "Catalog metadata"}
              </p>

              <div className="flex items-center gap-3">
                <button
                  className={`transition hover:scale-110 active:scale-95 ${
                    isFavorite ? "text-[var(--accent)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                  onClick={() => toggleFavorite(song.id)}
                  aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
                >
                  <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
                </button>
                <span className="hidden w-10 text-right text-sm text-[var(--text-muted)] md:inline">
                  {formatTime(song.duration)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Equalizer() {
  return (
    <span className="flex h-4 items-end gap-0.5 text-[var(--accent)]">
      {[0, 1, 2].map((item) => (
        <span
          key={item}
          className="h-3 w-1 origin-bottom animate-equalizer rounded-full bg-current"
          style={{ animationDelay: `${item * 0.12}s` }}
        />
      ))}
    </span>
  );
}
