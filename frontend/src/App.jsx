
import { useEffect, useMemo, useState } from "react";
import { api } from "./services/api";
import { usePlayer } from "./context/PlayerContext";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import PlaylistGrid from "./components/PlaylistGrid";
import SongList from "./components/SongList";
import PlayerBar from "./components/PlayerBar";
import Skeleton from "./components/Skeleton";
import AuthModal from "./components/AuthModal";
import UploadSongModal from "./components/UploadSongModal";
import HomeDashboard from "./components/HomeDashboard";
import ArtistPage from "./components/ArtistPage";
import GenrePage from "./components/GenrePage";
import BottomNav from "./components/BottomNav";
import AIAssistant from "./components/AIAssistant";

// ─── View types ─────────────────────────────────────────────────────────────
// "home"      → HomeDashboard
// "library"   → full song list
// "favorites" → favorited songs
// "playlist"  → a specific playlist's songs
// "artist"    → ArtistPage
// "genre"     → GenrePage
// "ai"        → Gemini AI Assistant

export default function App() {
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [search, setSearch] = useState("");
  const [artistFilter, setArtistFilter] = useState("");
  const [playableOnly, setPlayableOnly] = useState(false);
  const [meta, setMeta] = useState({
    total: 0,
    playable: 0,
    catalog: 0,
    artists: [],
    genres: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // View state
  const [view, setView] = useState({ type: "home" });
  const [activePlaylistId, setActivePlaylistId] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [trending, setTrending] = useState([]);
  const [theme, setTheme] = useState(
    () => localStorage.getItem("spotify-theme") || "dark"
  );
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const player = usePlayer();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("spotify-theme", theme);
  }, [theme]);

  useKeyboardShortcuts(player);

  // ─── Load songs ───────────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        setIsLoading(true);

        const [songData, playlistData, metaData] = await Promise.all([
          api.songs({
            search,
            artist: artistFilter,
            playable: playableOnly ? "true" : undefined,
            limit: 150
          }),
          api.playlists(),
          api.songMeta()
        ]);

        if (!isMounted) return;

        setSongs(songData);
        setPlaylists(playlistData);
        setMeta(metaData);
        setError("");
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    const timer = window.setTimeout(load, search ? 250 : 0);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [artistFilter, playableOnly, search, refreshTrigger]);

  // Fetch trending once on mount
  useEffect(() => {
    api.trending().then(setTrending).catch(() => {});
  }, []);

  // ─── Derived data ─────────────────────────────────────────────────────────
  const favoriteSongs = useMemo(
    () => songs.filter((song) => player.favorites.includes(song.id)),
    [player.favorites, songs]
  );

  const playableSongs = useMemo(
    () => songs.filter((song) => song.isPlayable),
    [songs]
  );

  const activePlaylist = useMemo(
    () =>
      playlists.find(
        (playlist) =>
          playlist.id === activePlaylistId ||
          playlist.slug === activePlaylistId
      ),
    [activePlaylistId, playlists]
  );

  const topArtists = meta.artists.slice(0, 8);
  const genres = meta.genres || [];

  // ─── View navigation ──────────────────────────────────────────────────────
  function navigateTo(type, param) {
    setView({ type, param });

    if (type !== "library") {
      setSearch("");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSidebarViewChange(type, param) {
    if (type === "home") {
      navigateTo("home");
    } else if (type === "library") {
      navigateTo("library");
    } else if (type === "favorites") {
      navigateTo("favorites");
    } else if (type === "ai") {
      navigateTo("ai");
    } else if (type === "genre") {
      navigateTo("genre", param);
    }
  }

  function openPlaylist(playlist) {
    setActivePlaylistId(playlist.id);
    navigateTo("playlist", playlist.id);
    setIsSidebarOpen(false);

    window.setTimeout(() => {
      document
        .getElementById("selected-playlist")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function handlePlaylistCreated(newPlaylist) {
    setPlaylists((previous) => [
      { ...newPlaylist, songs: [] },
      ...previous
    ]);
  }

  // When search is non-empty, show library view automatically
  useEffect(() => {
    if (search && view.type === "home") {
      setView({ type: "library" });
    }
  }, [search, view.type]);

  // ─── Render the correct main content ─────────────────────────────────────
  function renderMainContent() {
    if (isLoading) return <Skeleton />;

    if (error) {
      return (
        <div className="mb-6 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {error}
        </div>
      );
    }

    switch (view.type) {
      case "home":
        return (
          <HomeDashboard
            songs={songs}
            trending={trending}
            onArtistClick={(artist) => navigateTo("artist", artist)}
            onGenreClick={(genre) => navigateTo("genre", genre)}
          />
        );

      case "ai":
        return <AIAssistant />;

      case "artist":
        return (
          <ArtistPage
            artist={view.param}
            songs={songs}
            onBack={() => navigateTo("home")}
          />
        );

      case "genre":
        return (
          <GenrePage
            genre={view.param}
            songs={songs}
            onBack={() => navigateTo("home")}
          />
        );

      case "favorites":
        return (
          <div className="animate-fade-in">
            <SongList
              title="❤️ Your Favorites"
              songs={favoriteSongs}
              compact={false}
            />
          </div>
        );

      case "playlist":
        return (
          <div className="animate-fade-in">
            <section className="mb-6 rounded-[24px] border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
              <h2 className="mb-3 text-xl font-black">Playlists</h2>

              <PlaylistGrid
                playlists={playlists}
                songs={songs}
                onOpenPlaylist={openPlaylist}
              />
            </section>

            {activePlaylist && (
              <div id="selected-playlist" className="animate-slide-up">
                <SongList
                  title={activePlaylist.name}
                  songs={activePlaylist.songs}
                  compact
                />
              </div>
            )}
          </div>
        );

      case "library":
      default:
        return (
          <div className="animate-fade-in">
            {/* Catalog controls */}
            <section className="mb-6 rounded-[24px] border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-black">Catalog controls</h2>
                  <p className="text-sm text-zinc-400">
                    Filter artists, show playable tracks, and build a clean queue.
                  </p>
                </div>

                <button
                  className={`h-10 rounded-full px-4 text-sm font-bold transition active:scale-95 ${
                    playableOnly
                      ? "bg-emerald-400 text-black shadow-glow"
                      : "bg-white/10 text-zinc-200 hover:bg-white/15"
                  }`}
                  onClick={() => setPlayableOnly((value) => !value)}
                >
                  Playable only
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  className={`chip ${artistFilter === "" ? "chip-active" : ""}`}
                  onClick={() => setArtistFilter("")}
                >
                  All artists
                </button>

                {topArtists.map((artist) => (
                  <button
                    key={artist}
                    className={`chip ${
                      artistFilter === artist ? "chip-active" : ""
                    }`}
                    onClick={() => setArtistFilter(artist)}
                  >
                    {artist}
                  </button>
                ))}
              </div>
            </section>

            {/* Song sections */}
            <PlaylistGrid
              playlists={playlists}
              songs={songs}
              onOpenPlaylist={openPlaylist}
            />

            {playableSongs.length > 0 && (
              <SongList
                title="Ready to play"
                songs={playableSongs}
                compact
              />
            )}

            {favoriteSongs.length > 0 && (
              <SongList
                title="Favorites"
                songs={favoriteSongs}
                compact
              />
            )}

            <div className={search ? "animate-slide-up" : ""}>
              <SongList
                title={search ? `Search results for "${search}"` : "All songs"}
                songs={songs}
              />
            </div>

            {trending.length > 0 && !search && (
              <SongList
                title="🔥 Trending Now"
                songs={trending}
                compact
              />
            )}
          </div>
        );
    }
  }

  // ─── Page title for each view ─────────────────────────────────────────────
  function getPageTitle() {
    switch (view.type) {
      case "home":
        return { label: "Web Player", title: "Discover" };

      case "library":
        return {
          label: "Your Library",
          title: search ? `"${search}"` : "All Songs"
        };

      case "favorites":
        return { label: "Collection", title: "Your Favorites" };

      case "playlist":
        return {
          label: "Playlist",
          title: activePlaylist?.name || "Playlist"
        };

      case "artist":
        return { label: "Artist", title: view.param };

      case "genre":
        return { label: "Genre", title: view.param };

      case "ai":
        return { label: "AI Assistant", title: "SoundWave AI" };

      default:
        return { label: "Web Player", title: "Music Library" };
    }
  }

  const pageTitle = getPageTitle();

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--bg-color)] text-[var(--text-main)] transition-colors duration-300">
      {/* Ambient background gradient */}
      <div className="fixed inset-0 bg-[var(--gradient-ambient)]" />

      <div className="relative flex min-h-screen gap-4 p-3 pb-[180px] md:p-4 lg:pb-36">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          playlists={playlists}
          recentlyPlayed={player.recentlyPlayed}
          activePlaylistId={activePlaylistId}
          onOpenPlaylist={openPlaylist}
          onPlaylistCreated={handlePlaylistCreated}
          activeView={view.type}
          onViewChange={handleSidebarViewChange}
          genres={genres}
        />

        <main className="min-w-0 flex-1 rounded-[28px] border border-[var(--border-color)] bg-[var(--elevated-bg)] shadow-[var(--glass-shadow)] backdrop-blur-2xl transition-colors duration-300">
          <Navbar
            search={search}
            onSearch={(query) => {
              setSearch(query);
              if (query && view.type === "home") {
                setView({ type: "library" });
              }
            }}
            onMenu={() => setIsSidebarOpen(true)}
            onAuth={() => setAuthOpen(true)}
            onUpload={() => setUploadOpen(true)}
            activeView={view.type}
            onNavigate={navigateTo}
            theme={theme}
            onThemeToggle={() =>
              setTheme((current) =>
                current === "dark" ? "light" : "dark"
              )
            }
          />

          <div className="h-[calc(100vh-118px)] overflow-y-auto px-4 pb-8 pt-4 md:px-7">
            {/* Page header (hidden on Home, Artist, Genre and AI views) */}
            {view.type !== "home" &&
              view.type !== "artist" &&
              view.type !== "genre" &&
              view.type !== "ai" && (
                <section className="mb-6 overflow-hidden rounded-[24px] border border-[var(--border-color)] bg-[var(--elevated-bg)] p-4 shadow-[var(--glass-shadow)] backdrop-blur-xl animate-fade-in transition-colors duration-300">
                  <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
                        {pageTitle.label}
                      </p>

                      <h1 className="mt-1 text-2xl font-black text-[var(--text-main)] md:text-3xl">
                        {pageTitle.title}
                      </h1>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <Metric label="Songs" value={meta.total} />
                      <Metric label="Playable" value={meta.playable} />
                      <Metric
                        label="Artists"
                        value={meta.artists?.length ?? 0}
                      />
                    </div>
                  </div>
                </section>
              )}

            {/* Main content area */}
            {renderMainContent()}
          </div>
        </main>
      </div>

      <BottomNav
        activeView={view.type}
        onNavigate={navigateTo}
        onSearchClick={() =>
          document
            .querySelector('input[placeholder="Search songs or artists"]')
            ?.focus()
        }
      />

      <PlayerBar />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
      />

      <UploadSongModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={() => {
          setRefreshTrigger((value) => value + 1);
          api.trending().then(setTrending).catch(() => {});
        }}
      />
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-3 text-center backdrop-blur-xl">
      <p className="text-xl font-black text-white md:text-2xl">
        {value}
      </p>

      <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-zinc-400">
        {label}
      </p>
    </div>
  );
}
