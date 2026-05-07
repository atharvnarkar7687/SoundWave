import { ArrowLeft, Play, Shuffle } from "lucide-react";
import { useMemo } from "react";
import { usePlayer } from "../context/PlayerContext";
import SongList from "./SongList";

const GENRE_GRADIENTS = {
  Pop:        "linear-gradient(135deg, hsl(340,70%,28%) 0%, hsl(350,65%,18%) 100%)",
  Rock:       "linear-gradient(135deg, hsl(10,70%,28%) 0%, hsl(25,65%,18%) 100%)",
  "Hip-Hop":  "linear-gradient(135deg, hsl(270,60%,28%) 0%, hsl(280,55%,18%) 100%)",
  Jazz:       "linear-gradient(135deg, hsl(42,70%,28%) 0%, hsl(50,65%,18%) 100%)",
  Classical:  "linear-gradient(135deg, hsl(210,60%,28%) 0%, hsl(220,55%,18%) 100%)",
  Electronic: "linear-gradient(135deg, hsl(185,60%,28%) 0%, hsl(195,55%,18%) 100%)",
  Country:    "linear-gradient(135deg, hsl(30,65%,28%) 0%, hsl(40,60%,18%) 100%)",
  "R&B":      "linear-gradient(135deg, hsl(300,60%,28%) 0%, hsl(315,55%,18%) 100%)",
  Soul:       "linear-gradient(135deg, hsl(350,60%,28%) 0%, hsl(335,55%,18%) 100%)",
  Metal:      "linear-gradient(135deg, hsl(220,20%,22%) 0%, hsl(220,15%,14%) 100%)",
  Folk:       "linear-gradient(135deg, hsl(120,45%,22%) 0%, hsl(135,40%,14%) 100%)",
  Blues:      "linear-gradient(135deg, hsl(220,65%,28%) 0%, hsl(230,60%,18%) 100%)",
  Reggae:     "linear-gradient(135deg, hsl(140,60%,22%) 0%, hsl(155,55%,14%) 100%)",
  Latin:      "linear-gradient(135deg, hsl(5,70%,28%) 0%, hsl(20,65%,18%) 100%)",
  Dance:      "linear-gradient(135deg, hsl(60,65%,26%) 0%, hsl(75,60%,16%) 100%)",
};

const GENRE_EMOJIS = {
  Pop: "🎤", Rock: "🎸", "Hip-Hop": "🎧", Jazz: "🎷", Classical: "🎻",
  Electronic: "🎛️", Country: "🪕", "R&B": "🎶", Soul: "✨", Metal: "🤘",
  Folk: "🌿", Blues: "🎵", Reggae: "🌴", Latin: "💃", Dance: "🕺",
};

export default function GenrePage({ genre, songs, onBack }) {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();

  const genreSongs = useMemo(
    () => songs.filter((s) => s.genre?.toLowerCase() === genre?.toLowerCase()),
    [genre, songs]
  );

  const playableSongs = useMemo(
    () => genreSongs.filter((s) => s.isPlayable && s.url),
    [genreSongs]
  );

  const artists = useMemo(() => {
    const set = new Set(genreSongs.map((s) => s.artist).filter(Boolean));
    return [...set];
  }, [genreSongs]);

  const gradient = GENRE_GRADIENTS[genre] || "linear-gradient(135deg, hsl(220,25%,22%) 0%, hsl(220,20%,14%) 100%)";
  const emoji = GENRE_EMOJIS[genre] || "🎵";

  function handlePlayAll() {
    if (!playableSongs.length) return;
    const isCurrentGenre = playableSongs.some((s) => s.id === currentSong?.id);
    if (isCurrentGenre) {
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

  const isCurrentGenrePlaying =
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

      {/* ── Genre Hero Banner ────────────────────────────────────────────── */}
      <div
        className="relative mb-8 overflow-hidden rounded-[28px] border border-white/10 p-8 shadow-glass"
        style={{ background: gradient, minHeight: 200 }}
      >
        {/* Big emoji background */}
        <span className="pointer-events-none absolute -right-4 -top-4 select-none text-[120px] opacity-20 blur-sm">
          {emoji}
        </span>

        <div className="relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">Genre</p>
          <h1 className="mt-1 text-5xl font-black text-white sm:text-6xl">
            <span className="mr-3">{emoji}</span>
            {genre}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {genreSongs.length} songs
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {artists.length} artists
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {playableSongs.length} playable
            </span>
          </div>

          {playableSongs.length > 0 && (
            <div className="mt-5 flex items-center gap-3">
              <button
                className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-black transition hover:scale-[1.04] hover:bg-zinc-100 active:scale-95"
                onClick={handlePlayAll}
              >
                <Play size={17} fill="currentColor" />
                {isCurrentGenrePlaying ? "Pause" : "Play all"}
              </button>
              <button
                className="grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
                onClick={handleShuffle}
                aria-label="Shuffle"
              >
                <Shuffle size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Artists in this genre ────────────────────────────────────────── */}
      {artists.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {artists.slice(0, 15).map((a) => (
            <span
              key={a}
              className="rounded-full border border-[var(--border-color)] bg-[var(--elevated-bg)] px-3 py-1 text-xs font-bold text-[var(--text-muted)]"
            >
              {a}
            </span>
          ))}
        </div>
      )}

      {/* ── Song list ────────────────────────────────────────────────────── */}
      <SongList title={`All ${genre} songs`} songs={genreSongs} compact={false} />
    </div>
  );
}
