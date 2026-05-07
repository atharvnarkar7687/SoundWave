import { ArrowLeft, Play, Shuffle } from "lucide-react";
import { useMemo } from "react";
import { usePlayer } from "../context/PlayerContext";
import SongList from "./SongList";

// Generate a deterministic gradient from artist name (no randomness on re-render)
function artistGradient(name = "") {
  const hash = [...name].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue1 = hash % 360;
  const hue2 = (hash * 7 + 120) % 360;
  return `linear-gradient(135deg, hsl(${hue1},60%,28%) 0%, hsl(${hue2},55%,18%) 100%)`;
}

// Get initials for the avatar
function getInitials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ArtistPage({ artist, songs, onBack }) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const artistSongs = useMemo(
    () => songs.filter((s) => s.artist?.toLowerCase() === artist?.toLowerCase()),
    [artist, songs]
  );

  const playableSongs = useMemo(
    () => artistSongs.filter((s) => s.isPlayable && s.url),
    [artistSongs]
  );

  const albums = useMemo(() => {
    const map = {};
    artistSongs.forEach((s) => {
      const album = s.album || "Single";
      if (!map[album]) map[album] = [];
      map[album].push(s);
    });
    return map;
  }, [artistSongs]);

  const genres = useMemo(() => {
    const set = new Set(artistSongs.map((s) => s.genre).filter(Boolean));
    return [...set];
  }, [artistSongs]);

  const coverImage = artistSongs[0]?.cover;
  const gradient = artistGradient(artist);

  function handlePlayAll() {
    if (!playableSongs.length) return;
    const isCurrentArtist = playableSongs.some((s) => s.id === currentSong?.id);
    if (isCurrentArtist) {
      togglePlay();
    } else {
      playSong(playableSongs[0], playableSongs);
    }
  }

  function handleShuffle() {
    if (!playableSongs.length) return;
    const shuffled = [...playableSongs].sort(() => Math.random() - 0.5);
    playSong(shuffled[0], shuffled);
  }

  const isCurrentArtistPlaying =
    isPlaying && playableSongs.some((s) => s.id === currentSong?.id);

  return (
    <div className="animate-fade-in">
      {/* ── Back button ──────────────────────────────────────────────────── */}
      <button
        className="mb-4 flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--elevated-bg)] px-4 py-2 text-sm font-bold text-[var(--text-muted)] transition hover:bg-[var(--elevated-hover)] hover:text-[var(--text-main)] active:scale-95"
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* ── Artist Hero Banner ───────────────────────────────────────────── */}
      <div
        className="relative mb-8 overflow-hidden rounded-[28px] border border-white/10 shadow-glass"
        style={{ background: gradient, minHeight: 200 }}
      >
        {/* Background cover image blurred */}
        {coverImage && (
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20 blur-sm scale-110"
          />
        )}

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:flex-row sm:items-end">
          {/* Avatar */}
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-white/20 shadow-xl sm:h-36 sm:w-36">
            {coverImage ? (
              <img src={coverImage} alt={artist} className="h-full w-full object-cover" />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-3xl font-black text-white"
                style={{ background: gradient }}
              >
                {getInitials(artist)}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">Artist</p>
            <h1 className="mt-1 text-4xl font-black text-white sm:text-5xl">{artist}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                {artistSongs.length} songs
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                {playableSongs.length} playable
              </span>
              {genres.slice(0, 2).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          {playableSongs.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                className="flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-black text-black shadow-glow transition hover:scale-[1.04] hover:bg-emerald-300 active:scale-95"
                onClick={handlePlayAll}
              >
                <Play size={17} fill="currentColor" />
                {isCurrentArtistPlaying ? "Pause" : "Play all"}
              </button>
              <button
                className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                onClick={handleShuffle}
                aria-label="Shuffle"
              >
                <Shuffle size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Song list ────────────────────────────────────────────────────── */}
      <SongList
        title={`All songs by ${artist}`}
        songs={artistSongs}
        compact={false}
      />
    </div>
  );
}
