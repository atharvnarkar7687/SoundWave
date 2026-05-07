import { useMemo } from "react";
import { Clock, Flame, Play, Sparkles, TrendingUp } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";
import { formatTime } from "../utils/time";

// ─── Greeting helper ────────────────────────────────────────────────────────
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── Compact song card ──────────────────────────────────────────────────────
function SongCard({ song, onPlay, isCurrent, isPlaying }) {
  const canPlay = song.isPlayable && song.url;
  return (
    <button
      className={`group relative flex flex-col gap-3 rounded-2xl border p-3 text-left transition duration-200 hover:scale-[1.02] hover:shadow-glass active:scale-[0.98] ${
        isCurrent
          ? "border-[var(--accent)]/40 bg-[var(--accent)]/10 shadow-glow"
          : "border-[var(--border-color)] bg-[var(--elevated-bg)] hover:border-[var(--accent)]/20 hover:bg-[var(--elevated-hover)]"
      }`}
      onClick={() => canPlay && onPlay(song)}
      disabled={!canPlay}
      aria-label={`Play ${song.title}`}
    >
      <div className="relative">
        <img
          src={song.cover}
          alt=""
          className="h-full w-full rounded-xl object-cover aspect-square"
          loading="lazy"
        />
        <div
          className={`absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 transition duration-200 ${
            isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {isCurrent && isPlaying ? (
            <div className="flex items-end gap-0.5 h-5">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="w-1 bg-emerald-400 rounded-full animate-equalizer"
                  style={{ height: `${60 + i * 10}%`, animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          ) : (
            <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-400 text-black shadow-glow">
              <Play size={18} fill="currentColor" />
            </div>
          )}
        </div>
      </div>
      <div className="min-w-0">
        <p className={`truncate text-sm font-bold ${isCurrent ? "text-[var(--accent)]" : "text-[var(--text-main)]"}`}>
          {song.title}
        </p>
        <p className="truncate text-xs text-[var(--text-muted)]">{song.artist}</p>
        {song.duration > 0 && (
          <p className="mt-0.5 text-xs text-[var(--text-muted)] opacity-60">{formatTime(song.duration)}</p>
        )}
      </div>
    </button>
  );
}

// ─── Horizontal scroll section ───────────────────────────────────────────────
function ScrollSection({ title, icon: Icon, iconColor, songs, onPlay, currentSong, isPlaying, emptyMsg }) {
  if (!songs || songs.length === 0) {
    return (
      <section className="mb-8">
        <div className="mb-4 flex items-center gap-2">
          <Icon size={20} className={iconColor} />
          <h2 className="text-xl font-black">{title}</h2>
        </div>
        <p className="text-sm text-[var(--text-muted)]">{emptyMsg}</p>
      </section>
    );
  }

  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={20} className={iconColor} />
          <h2 className="text-xl font-black">{title}</h2>
        </div>
        <span className="text-xs text-[var(--text-muted)] font-semibold uppercase tracking-widest">
          {songs.length} songs
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {songs.slice(0, 6).map((song) => (
          <SongCard
            key={song.id}
            song={song}
            onPlay={onPlay}
            isCurrent={currentSong?.id === song.id}
            isPlaying={isPlaying}
          />
        ))}
      </div>
    </section>
  );
}

// ─── Top Charts horizontal row ───────────────────────────────────────────────
function TopChartRow({ song, rank, onPlay, isCurrent, isPlaying }) {
  const canPlay = song.isPlayable && song.url;
  return (
    <button
      className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition duration-150 hover:bg-[var(--elevated-hover)] active:scale-[0.99] ${
        isCurrent ? "bg-emerald-400/10" : ""
      }`}
      onClick={() => canPlay && onPlay(song)}
      disabled={!canPlay}
    >
      <span
        className={`w-6 shrink-0 text-center text-sm font-black ${
          rank <= 3 ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
        }`}
      >
        {rank <= 3 ? ["🥇","🥈","🥉"][rank - 1] : rank}
      </span>
      <img src={song.cover} alt="" className="h-10 w-10 rounded-lg object-cover shrink-0" />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-bold ${isCurrent ? "text-[var(--accent)]" : "text-[var(--text-main)]"}`}>
          {song.title}
        </p>
        <p className="truncate text-xs text-[var(--text-muted)]">{song.artist}</p>
      </div>
      {(song.playCount > 0) && (
        <span className="hidden shrink-0 text-xs text-[var(--text-muted)] sm:block">
          {song.playCount.toLocaleString()} plays
        </span>
      )}
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
            isCurrent && isPlaying
              ? "bg-[var(--accent)] text-black"
              : "bg-[var(--elevated-bg)] text-[var(--text-muted)] opacity-0 group-hover:opacity-100"
        }`}
      >
        {isCurrent && isPlaying ? (
          <div className="flex items-end gap-0.5 h-3">
            {[0,1,2].map((i) => (
              <span key={i} className="w-0.5 bg-black rounded-full animate-equalizer" style={{ height: "60%", animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        ) : (
          <Play size={14} fill="currentColor" />
        )}
      </span>
    </button>
  );
}

// ─── Main HomeDashboard ──────────────────────────────────────────────────────
export default function HomeDashboard({ songs, trending, onArtistClick, onGenreClick }) {
  const { user, isLoggedIn } = useAuth();
  const { currentSong, isPlaying, recentlyPlayed, playSong } = usePlayer();

  // "Jump Back In" — recently played songs that still exist in the catalog
  const jumpBackIn = useMemo(() => {
    if (!recentlyPlayed?.length) return [];
    // Filter to only songs that are actually playable (have audio URL)
    return recentlyPlayed
      .filter((s) => s.isPlayable && s.url)
      .slice(0, 6);
  }, [recentlyPlayed]);

  // "Made For You" — songs from artists the user listens to most
  const madeForYou = useMemo(() => {
    if (!recentlyPlayed?.length) return songs.filter((s) => s.isPlayable).slice(0, 6);
    // Count artist frequency in recently played
    const artistCount = {};
    recentlyPlayed.forEach((s) => {
      if (s.artist) artistCount[s.artist] = (artistCount[s.artist] || 0) + 1;
    });
    const topArtists = Object.entries(artistCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([artist]) => artist);

    // Songs from those artists (exclude recently played ones)
    const recentIds = new Set(recentlyPlayed.map((s) => s.id));
    const recommended = songs.filter(
      (s) => s.isPlayable && topArtists.includes(s.artist) && !recentIds.has(s.id)
    );
    // Pad with popular songs if not enough
    if (recommended.length < 6) {
      const extra = songs
        .filter((s) => s.isPlayable && !recentIds.has(s.id) && !recommended.find((r) => r.id === s.id))
        .slice(0, 6 - recommended.length);
      return [...recommended, ...extra].slice(0, 6);
    }
    return recommended.slice(0, 6);
  }, [recentlyPlayed, songs]);

  function handlePlay(song) {
    playSong(song, songs.filter((s) => s.isPlayable && s.url));
  }

  return (
    <div className="animate-fade-in">
      {/* ── Greeting Banner ─────────────────────────────────────────────── */}
      <div className="mb-8 overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-emerald-500/20 via-white/[0.04] to-pink-500/10 p-6 shadow-glass backdrop-blur-xl">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-emerald-300">
            {getGreeting()}
          </p>
          <h1 className="text-3xl font-black text-[var(--text-main)] md:text-4xl">
            {isLoggedIn && user?.name ? (
              <>
                Welcome back,{" "}
                <span className="bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
                  {user.name.split(" ")[0]}
                </span>
                .
              </>
            ) : (
              "Your music, your way."
            )}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {songs.length} songs in the catalog · {songs.filter((s) => s.isPlayable).length} ready to play
          </p>
        </div>

        {/* Quick stats pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { label: "Songs", value: songs.length },
            { label: "Artists", value: new Set(songs.map((s) => s.artist)).size },
            { label: "Genres", value: new Set(songs.map((s) => s.genre)).size },
          ].map(({ label, value }) => (
            <span
              key={label}
              className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs font-bold text-zinc-300 backdrop-blur-xl"
            >
              {value} {label}
            </span>
          ))}
        </div>
      </div>

      {/* ── Jump Back In ────────────────────────────────────────────────── */}
      <ScrollSection
        title="Jump Back In"
        icon={Clock}
        iconColor="text-pink-300"
        songs={jumpBackIn}
        onPlay={handlePlay}
        currentSong={currentSong}
        isPlaying={isPlaying}
        emptyMsg="Play some songs to see your history here."
      />

      {/* ── Made For You ────────────────────────────────────────────────── */}
      <ScrollSection
        title="Made For You"
        icon={Sparkles}
        iconColor="text-violet-300"
        songs={madeForYou}
        onPlay={handlePlay}
        currentSong={currentSong}
        isPlaying={isPlaying}
        emptyMsg="We'll suggest songs as you explore."
      />

      {/* ── Top Charts ──────────────────────────────────────────────────── */}
      {trending && trending.length > 0 && (
        <section className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-orange-300" />
            <h2 className="text-xl font-black">Top Charts</h2>
          </div>
          <div className="overflow-hidden rounded-[24px] border border-[var(--border-color)] bg-[var(--elevated-bg)] backdrop-blur-xl">
            {trending.slice(0, 10).map((song, i) => (
              <div key={song.id} className="border-b border-[var(--border-color)] last:border-b-0">
                <TopChartRow
                  song={song}
                  rank={i + 1}
                  onPlay={handlePlay}
                  isCurrent={currentSong?.id === song.id}
                  isPlaying={isPlaying}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Browse by Genre ──────────────────────────────────────────────── */}
      <GenreBrowseGrid songs={songs} onGenreClick={onGenreClick} />

      {/* ── Browse by Artist ─────────────────────────────────────────────── */}
      <ArtistBrowseGrid songs={songs} onArtistClick={onArtistClick} />
    </div>
  );
}

// ─── Genre Browse ────────────────────────────────────────────────────────────
// Deterministic HSL color from any string (works for any genre name)
function genreColor(name = "") {
  const hash = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const hue = hash % 360;
  return {
    bg: `linear-gradient(135deg, hsl(${hue},65%,28%) 0%, hsl(${(hue + 40) % 360},55%,16%) 100%)`,
    glow: `hsl(${hue},65%,50%)`,
  };
}

// Well-known genres get specific emojis; everything else gets a fallback
const KNOWN_EMOJIS = {
  pop: "🎤", rock: "🎸", "hip-hop": "🎧", "hip hop": "🎧", rap: "🎤",
  jazz: "🎷", classical: "🎻", electronic: "🎛️", edm: "🎛️",
  country: "🪕", "r&b": "🎶", rnb: "🎶", soul: "✨", metal: "🤘",
  folk: "🌿", blues: "🎵", reggae: "🌴", latin: "💃", dance: "🕺",
  indie: "🌟", alternative: "⚡", punk: "🤟", funk: "🕹️",
  gospel: "🙏", kpop: "💫", "lo-fi": "🎧", lofi: "🎧",
  ambient: "🌌", trap: "🔥", drill: "💎", afrobeats: "🌍",
};

function getGenreEmoji(genre = "") {
  const key = genre.toLowerCase();
  // Exact match
  if (KNOWN_EMOJIS[key]) return KNOWN_EMOJIS[key];
  // Partial match — if any known keyword appears inside the genre name
  for (const [kw, emoji] of Object.entries(KNOWN_EMOJIS)) {
    if (key.includes(kw)) return emoji;
  }
  return "🎵";
}

function GenreBrowseGrid({ songs, onGenreClick }) {
  const genres = useMemo(() => {
    const counts = {};
    songs.forEach((s) => {
      if (s.genre) counts[s.genre] = (counts[s.genre] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 12)
      .map(([genre, count]) => ({ genre, count }));
  }, [songs]);

  if (!genres.length) return null;

  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center gap-2">
        <Flame size={20} className="text-orange-400" />
        <h2 className="text-xl font-black">Browse by Genre</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {genres.map(({ genre, count }) => {
          const { bg } = genreColor(genre);
          const emoji = getGenreEmoji(genre);
          return (
            <button
              key={genre}
              className="group relative flex flex-col justify-end overflow-hidden rounded-2xl border border-white/10 p-3 text-left shadow-sm transition duration-200 hover:scale-[1.03] hover:border-white/25 hover:shadow-glass active:scale-[0.98]"
              style={{ aspectRatio: "1 / 1", background: bg }}
              onClick={() => onGenreClick(genre)}
            >
              <span className="absolute right-3 top-3 text-3xl opacity-80 transition group-hover:scale-125 group-hover:opacity-100">
                {emoji}
              </span>
              <p className="truncate text-sm font-black text-white drop-shadow">{genre}</p>
              <p className="text-xs text-white/60">{count} songs</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ─── Artist Browse ────────────────────────────────────────────────────────────
// Generate a unique gradient + initials for each artist name
function artistColor(name = "") {
  const hash = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const hue = hash % 360;
  return `linear-gradient(135deg, hsl(${hue},60%,32%) 0%, hsl(${(hue + 50) % 360},50%,20%) 100%)`;
}
function artistInitials(name = "") {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function ArtistBrowseGrid({ songs, onArtistClick }) {
  const artists = useMemo(() => {
    const map = {};
    songs.forEach((s) => {
      if (!s.artist) return;
      if (!map[s.artist]) map[s.artist] = { count: 0, covers: [], playable: 0 };
      map[s.artist].count += 1;
      if (s.isPlayable) map[s.artist].playable += 1;
      // Collect unique covers so we pick the best one
      if (s.cover && !map[s.artist].covers.includes(s.cover)) {
        map[s.artist].covers.push(s.cover);
      }
    });
    return Object.entries(map)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 12)
      .map(([artist, data]) => ({ artist, covers: data.covers, count: data.count, playable: data.playable }));
  }, [songs]);

  if (!artists.length) return null;

  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={20} className="text-emerald-300" />
        <h2 className="text-xl font-black">Featured Artists</h2>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {artists.map(({ artist, covers, count }) => {
          const gradient = artistColor(artist);
          const initials = artistInitials(artist);
          const cover = covers[0] || null;
          return (
            <button
              key={artist}
              className="group flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition duration-200 hover:bg-[var(--elevated-hover)] active:scale-95"
              onClick={() => onArtistClick(artist)}
            >
              {/* Avatar: image with gradient+initials fallback */}
              <div
                className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--border-color)] transition duration-200 group-hover:border-[var(--accent)]/60 group-hover:shadow-glow sm:h-20 sm:w-20"
                style={{ background: gradient }}
              >
                {cover ? (
                  <img
                    src={cover}
                    alt={artist}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                ) : null}
                {/* Initials overlay — always behind the image, shows if image fails */}
                <span
                  className="absolute inset-0 flex items-center justify-center text-sm font-black text-white/80 sm:text-base"
                  aria-hidden
                >
                  {initials}
                </span>
              </div>
              <div className="min-w-0 w-full">
                <p className="truncate text-xs font-bold text-[var(--text-main)]">{artist}</p>
                <p className="text-[10px] text-[var(--text-muted)]">{count} songs</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
