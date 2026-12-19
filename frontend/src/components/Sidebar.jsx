
import { Clock3, Compass, Heart, Home, Library, Music2, Play, PlayCircle, Plus, Sparkles, X } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { api } from "../services/api";

const GENRE_COLORS = {
  Pop: "#ec4899",
  Rock: "#f97316",
  "Hip-Hop": "#a855f7",
  Jazz: "#f59e0b",
  Classical: "#3b82f6",
  Electronic: "#06b6d4",
  Country: "#f59e0b",
  "R&B": "#d946ef",
  Soul: "#f43f5e",
  Metal: "#6b7280",
  Folk: "#22c55e",
  Blues: "#6366f1",
  Reggae: "#10b981",
  Latin: "#ef4444",
  Dance: "#eab308",
};

export default function Sidebar({
  isOpen,
  onClose,
  playlists,
  recentlyPlayed,
  activePlaylistId,
  onOpenPlaylist,
  onPlaylistCreated,
  activeView,
  onViewChange,
  genres = [],
}) {
  const { playSong } = usePlayer();
  const { isLoggedIn, token } = useAuth();
  const [isCreating, setIsCreating] = useState(false);

  function playPlaylist(event, playlist) {
    event.stopPropagation();
    const playableSongs = playlist.songs.filter(
      (song) => song.isPlayable && song.url
    );

    if (!playableSongs.length) return;

    playSong(playableSongs[0], playableSongs);
    onOpenPlaylist(playlist);
  }

  async function handleCreatePlaylist() {
    const name = window.prompt("Playlist name:");
    if (!name?.trim()) return;

    setIsCreating(true);

    try {
      const playlist = await api.createPlaylist(name.trim(), "", token);
      if (onPlaylistCreated) onPlaylistCreated(playlist);
    } catch (error) {
      alert(error.message || "Failed to create playlist");
    } finally {
      setIsCreating(false);
    }
  }

  function handleNavClick(view) {
    if (onViewChange) onViewChange(view);
    onClose();
  }

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[86vw] max-w-sm border-r border-[var(--border-color)] bg-[var(--bg-color)] p-4 shadow-[var(--glass-shadow)] backdrop-blur-2xl transition-transform duration-300 lg:static lg:z-auto lg:w-80 lg:max-w-none lg:translate-x-0 lg:rounded-[28px] lg:border lg:bg-[var(--elevated-bg)] overflow-y-auto ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400 text-black shadow-glow">
              <Music2 size={23} fill="currentColor" />
            </div>

            <div>
              <p className="text-lg font-black text-[var(--text-main)]">
                SoundWave
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Music streaming app
              </p>
            </div>
          </div>

          <button
            className="icon-button lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          <button
            className={`nav-item w-full text-left ${
              activeView === "home" ? "active" : ""
            }`}
            onClick={() => handleNavClick("home")}
          >
            <Home size={19} /> Home
          </button>

          <button
            className={`nav-item w-full text-left ${
              activeView === "library" ? "active" : ""
            }`}
            onClick={() => handleNavClick("library")}
          >
            <Library size={19} /> Library
          </button>

          <button
            className={`nav-item w-full text-left ${
              activeView === "favorites" ? "active" : ""
            }`}
            onClick={() => handleNavClick("favorites")}
          >
            <Heart size={19} /> Favorites
          </button>

          {/* Gemini AI Assistant */}
          <button
            className={`nav-item w-full text-left ${
              activeView === "ai" ? "active" : ""
            }`}
            onClick={() => handleNavClick("ai")}
          >
            <Sparkles size={19} /> AI Assistant
          </button>
        </nav>

        {/* Browse Genres */}
        {genres.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              <Compass size={14} />
              Browse
            </div>

            <div className="grid grid-cols-2 gap-2">
              {genres.slice(0, 8).map((genre) => {
                const color = GENRE_COLORS[genre] || "#6b7280";

                return (
                  <button
                    key={genre}
                    className="rounded-xl px-3 py-2 text-left text-xs font-bold text-white transition hover:opacity-90 active:scale-95"
                    style={{
                      backgroundColor: `${color}33`,
                      border: `1px solid ${color}44`,
                    }}
                    onClick={() => {
                      if (onViewChange) onViewChange("genre", genre);
                      onClose();
                    }}
                  >
                    <span
                      className="mb-1 block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Playlists */}
        <div className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--elevated-bg)] p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
              <PlayCircle size={18} className="text-[var(--accent)]" />
              Your playlists
            </div>

            {isLoggedIn && (
              <button
                className="grid h-7 w-7 place-items-center rounded-full bg-[var(--elevated-bg)] text-[var(--text-muted)] transition hover:bg-[var(--accent)]/20 hover:text-[var(--accent)] active:scale-95 disabled:opacity-50"
                onClick={handleCreatePlaylist}
                disabled={isCreating}
                aria-label="Create new playlist"
                title="New playlist"
              >
                <Plus size={14} />
              </button>
            )}
          </div>

          <div className="space-y-3">
            {playlists.length === 0 && (
              <p className="text-sm text-[var(--text-muted)]">
                No playlists yet.
              </p>
            )}

            {playlists.map((playlist) => (
              <div
                key={playlist.id}
                className={`group flex w-full items-center gap-3 rounded-2xl p-2 transition hover:bg-[var(--elevated-hover)] ${
                  activePlaylistId === playlist.id ||
                  activePlaylistId === playlist.slug
                    ? "bg-[var(--elevated-hover)] shadow-glow"
                    : ""
                }`}
              >
                <button
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  onClick={() => {
                    onOpenPlaylist(playlist);
                    onClose();
                  }}
                  aria-label={`Open ${playlist.name}`}
                >
                  <img
                    className="h-12 w-12 rounded-xl object-cover"
                    src={playlist.cover}
                    alt=""
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text-main)]">
                      {playlist.name}
                    </p>

                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {playlist.songs.length} songs ·{" "}
                      {
                        playlist.songs.filter((song) => song.isPlayable)
                          .length
                      }{" "}
                      playable
                    </p>
                  </div>
                </button>

                <button
                  className="grid h-9 w-9 place-items-center rounded-full bg-emerald-400 text-black opacity-0 shadow-glow transition hover:scale-105 active:scale-95 group-hover:opacity-100 disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40 disabled:shadow-none"
                  onClick={(event) => playPlaylist(event, playlist)}
                  disabled={
                    !playlist.songs.some(
                      (song) => song.isPlayable && song.url
                    )
                  }
                  aria-label={`Play ${playlist.name}`}
                >
                  <Play size={16} fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Recently Played */}
        <div className="mt-5 rounded-3xl border border-[var(--border-color)] bg-[var(--elevated-bg)] p-4">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
            <Clock3 size={18} className="text-[var(--accent)]" />
            Recently played
          </div>

          <div className="space-y-3">
            {recentlyPlayed.length === 0 && (
              <p className="text-sm text-[var(--text-muted)]">
                Play a song to start your history.
              </p>
            )}

            {recentlyPlayed.slice(0, 5).map((song) => (
              <button
                key={song.id}
                className="group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-[var(--elevated-hover)] active:scale-[0.99]"
                onClick={() => playSong(song, recentlyPlayed)}
              >
                <img
                  className="h-10 w-10 rounded-lg object-cover"
                  src={song.cover}
                  alt=""
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text-main)]">
                    {song.title}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {song.artist}
                  </p>
                </div>

                <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--elevated-hover)] text-[var(--text-main)] opacity-0 transition group-hover:opacity-100">
                  <Play size={14} fill="currentColor" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {isOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-label="Close overlay"
        />
      )}
    </>
  );
}
