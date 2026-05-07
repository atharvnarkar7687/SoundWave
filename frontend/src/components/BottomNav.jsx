import { Heart, Home, Library } from "lucide-react";

export default function BottomNav({ activeView, onNavigate, onSearchClick }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t border-[var(--border-color)] bg-[var(--bg-color)]/95 px-4 shadow-[var(--glass-shadow)] backdrop-blur-2xl lg:hidden">
      <button
        className={`flex flex-col items-center gap-1 p-2 ${
          activeView === "home" ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
        }`}
        onClick={() => onNavigate("home")}
      >
        <Home size={24} className={activeView === "home" ? "drop-shadow-glow" : ""} />
        <span className="text-[10px] font-bold">Home</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 p-2 ${
          activeView === "library" ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
        }`}
        onClick={() => onNavigate("library")}
      >
        <Library size={24} className={activeView === "library" ? "drop-shadow-glow" : ""} />
        <span className="text-[10px] font-bold">Library</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 p-2 ${
          activeView === "favorites" ? "text-[var(--text-main)]" : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
        }`}
        onClick={() => onNavigate("favorites")}
      >
        <Heart size={24} className={activeView === "favorites" ? "drop-shadow-glow" : ""} />
        <span className="text-[10px] font-bold">Favorites</span>
      </button>
    </nav>
  );
}
