import { X } from "lucide-react";

export default function LyricsModal({ isOpen, onClose, currentSong }) {
  if (!isOpen || !currentSong) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-label="Close modal"
      />
      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px] border border-[var(--border-color)] bg-[var(--elevated-bg)] shadow-glass backdrop-blur-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-6 py-5">
          <div>
            <h2 className="text-xl font-black text-[var(--text-main)]">Lyrics</h2>
            <p className="text-sm font-bold text-[var(--text-muted)]">{currentSong.title} • {currentSong.artist}</p>
          </div>
          <button className="icon-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-8 md:px-10">
          {currentSong.lyrics ? (
            <p className="whitespace-pre-line text-lg font-semibold leading-relaxed text-[var(--text-main)] md:text-2xl md:leading-loose">
              {currentSong.lyrics}
            </p>
          ) : (
            <div className="py-12 text-center text-[var(--text-muted)]">
              <p className="text-xl font-bold">No lyrics available</p>
              <p className="mt-2 text-sm">We don't have lyrics for this song yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
