import { ChevronLeft, ChevronRight, Home, LogOut, Menu, Moon, Plus, Search, Sun, Upload, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ search, onSearch, onMenu, onAuth, onUpload, activeView, onNavigate, theme, onThemeToggle }) {
  const { user, isLoggedIn, logout } = useAuth();

  function getInitials(name = "") {
    return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  }

  function handleBack() {
    if (["artist", "genre", "playlist", "favorites"].includes(activeView)) {
      onNavigate("home");
    }
  }

  const canGoBack = ["artist", "genre", "playlist", "favorites", "library"].includes(activeView);

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[var(--border-color)] bg-[var(--elevated-bg)] px-4 py-4 backdrop-blur-2xl md:px-7">
      <button className="icon-button lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>

      {/* Back / Forward navigation */}
      <div className="hidden gap-2 md:flex">
        <button
          className={`icon-button transition ${!canGoBack ? "opacity-40 cursor-not-allowed" : ""}`}
          onClick={handleBack}
          disabled={!canGoBack}
          aria-label="Back"
        >
          <ChevronLeft size={18} />
        </button>
        <button className="icon-button opacity-40 cursor-not-allowed" disabled aria-label="Forward">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Home button (Phase 4) */}
      <button
        className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-sm font-bold transition hover:bg-[var(--elevated-hover)] active:scale-95 md:flex ${
          activeView === "home"
            ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
            : "border-[var(--border-color)] bg-[var(--elevated-bg)] text-[var(--text-muted)]"
        }`}
        onClick={() => onNavigate("home")}
        aria-label="Home"
      >
        <Home size={15} />
        Home
      </button>

      {/* Search */}
      <label className="group relative min-w-0 flex-1 md:max-w-xl">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition group-focus-within:text-[var(--accent)]"
          size={18}
        />
        <input
          className="h-12 w-full rounded-full border border-[var(--border-color)] bg-[var(--elevated-bg)] pl-11 pr-4 text-sm text-[var(--text-main)] outline-none backdrop-blur-xl transition placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:bg-[var(--elevated-hover)] focus:shadow-glow"
          placeholder="Search songs or artists"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>

      <button className="icon-button hidden sm:grid" onClick={onThemeToggle} aria-label="Toggle theme">
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>


      {/* Upload button */}
      <button
        className="hidden items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-2 text-sm font-bold text-[var(--accent)] transition hover:bg-[var(--accent)]/20 hover:shadow-glow active:scale-95 sm:flex"
        onClick={onUpload}
        aria-label="Upload song"
      >
        <Upload size={15} />
        Upload
      </button>
      <button className="icon-button sm:hidden" onClick={onUpload} aria-label="Upload song">
        <Plus size={18} />
      </button>

      {/* Auth */}
      {isLoggedIn ? (
        <div className="flex items-center gap-2">
          <div
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-black text-black shadow-glow sm:flex"
            title={user.name}
          >
            {getInitials(user.name)}
          </div>
          <button
            className="icon-button"
            onClick={logout}
            aria-label="Log out"
            title={`Log out (${user.name})`}
          >
            <LogOut size={17} />
          </button>
        </div>
      ) : (
        <>
          <button className="secondary-button hidden sm:inline-flex" onClick={onAuth}>
            Sign in
          </button>
          <button className="icon-button sm:hidden" onClick={onAuth} aria-label="Sign in">
            <UserRound size={18} />
          </button>
        </>
      )}
    </header>
  );
}
