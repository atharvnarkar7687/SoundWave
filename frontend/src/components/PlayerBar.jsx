import {
  Heart, ListMusic, Mic2, Pause, Play,
  Repeat, Repeat1, Shuffle,
  SkipBack, SkipForward,
  Volume, Volume1, Volume2, VolumeX
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import { formatTime } from "../utils/time";
import { useState } from "react";
import LyricsModal from "./LyricsModal";
import QueuePanel from "./QueuePanel";

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    shuffle,
    repeat,
    favorites,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    setShuffle,
    setRepeat,
    toggleFavorite,
  } = usePlayer();

  const [prevVolume, setPrevVolume] = useState(0.8);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const repeatIcon = repeat === "one" ? <Repeat1 size={18} /> : <Repeat size={18} />;

  function cycleRepeat() {
    setRepeat(repeat === "off" ? "all" : repeat === "all" ? "one" : "off");
  }

  function toggleMute() {
    if (volume > 0) {
      setPrevVolume(volume);
      setVolume(0);
    } else {
      setVolume(prevVolume || 0.8);
    }
  }

  function getVolumeIcon() {
    if (volume === 0) return <VolumeX size={18} />;
    if (volume < 0.35) return <Volume size={18} />;
    if (volume < 0.7) return <Volume1 size={18} />;
    return <Volume2 size={18} />;
  }

  return (
    <>
      {/* ── Player Bar ────────────────────────────────────────────────────── */}
      {/* On mobile: sits above the BottomNav with a gap (bottom-[76px] = 64px nav + 12px gap)
          On lg+: sits at very bottom (bottom-5) */}
      <div className="fixed inset-x-0 bottom-[76px] z-30 px-3 lg:bottom-5 lg:px-5">
        <div className="mx-auto max-w-7xl rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-color)]/95 shadow-[var(--glass-shadow)] backdrop-blur-2xl">

          {/* ── Desktop: full seek bar ── */}
          <div className="hidden items-center gap-3 px-4 pt-3 md:flex">
            <span className="w-10 shrink-0 text-right text-xs tabular-nums text-[var(--text-muted)]">
              {formatTime(currentTime)}
            </span>
            <input
              className="range seek-range flex-1"
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={(e) => seek(Number(e.target.value))}
              style={{ "--value": `${progress}%` }}
              aria-label="Seek"
            />
            <span className={`w-10 shrink-0 text-xs tabular-nums ${duration ? "text-[var(--text-muted)]" : "text-[var(--text-muted)] opacity-40"}`}>
              {formatTime(duration || currentSong?.duration)}
            </span>
          </div>

          {/* ── Main controls row ── */}
          <div className="flex items-center justify-between gap-2 p-3 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-4 md:px-4 md:pb-4 md:pt-2">

            {/* Song info */}
            <div className="flex min-w-0 items-center gap-3">
              {currentSong ? (
                <>
                  <div className="relative shrink-0">
                    <img
                      className="h-10 w-10 rounded-xl object-cover shadow-lg transition duration-300 hover:scale-105 md:h-14 md:w-14 md:rounded-2xl"
                      src={currentSong.cover}
                      alt=""
                    />
                    {isPlaying && (
                      <div className="absolute inset-0 flex items-end justify-center rounded-xl bg-black/40 pb-1 md:rounded-2xl">
                        <Waveform />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-[var(--text-main)] md:text-base">
                      {currentSong.title}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)] md:text-sm">
                      {currentSong.artist}
                      <span
                        className={`ml-2 hidden rounded-full px-2 py-0.5 text-xs font-bold md:inline-block ${
                          currentSong.isPlayable
                            ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                            : "bg-[var(--elevated-bg)] text-[var(--text-muted)]"
                        }`}
                      >
                        {currentSong.isPlayable ? "Playing" : "Preview"}
                      </span>
                    </p>
                  </div>
                  <button
                    className={`hidden shrink-0 transition hover:scale-110 active:scale-95 sm:block ${
                      favorites.includes(currentSong.id)
                        ? "text-[var(--accent)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                    onClick={() => toggleFavorite(currentSong.id)}
                    aria-label="Toggle favorite"
                  >
                    <Heart size={18} fill={favorites.includes(currentSong.id) ? "currentColor" : "none"} />
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3 text-[var(--text-muted)]">
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-[var(--elevated-bg)] md:h-14 md:w-14 md:rounded-2xl" />
                  <div>
                    <p className="text-sm font-bold text-[var(--text-main)] md:text-base">Nothing playing</p>
                    <p className="text-xs md:text-sm">Choose a track to start</p>
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex shrink-0 items-center justify-center gap-1 md:gap-2">
              {/* Shuffle — hidden on mobile */}
              <button
                className={`hidden control-button md:grid ${shuffle ? "text-[var(--accent)]" : ""}`}
                onClick={() => setShuffle(!shuffle)}
                aria-label="Shuffle"
                title="Shuffle (S)"
              >
                <Shuffle size={18} />
              </button>
              {/* Previous — visible on all sizes */}
              <button
                className="control-button grid"
                onClick={previous}
                aria-label="Previous"
                title="Previous (P)"
              >
                <SkipBack size={20} fill="currentColor" />
              </button>
              {/* Play/Pause — always visible */}
              <button
                className="grid h-10 w-10 place-items-center rounded-full bg-[var(--text-main)] text-[var(--bg-color)] shadow-glow transition duration-200 hover:scale-105 hover:bg-[var(--accent)] active:scale-95 md:h-14 md:w-14"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                title="Play / Pause (Space)"
              >
                <span className="flex items-center justify-center">
                  {isPlaying
                    ? <Pause size={18} fill="currentColor" className="md:hidden" />
                    : <Play  size={18} fill="currentColor" className="md:hidden" />}
                  {isPlaying
                    ? <Pause size={24} fill="currentColor" className="hidden md:block" />
                    : <Play  size={24} fill="currentColor" className="hidden md:block" />}
                </span>
              </button>
              {/* Next — always visible */}
              <button className="control-button" onClick={next} aria-label="Next" title="Next (N)">
                <SkipForward size={20} fill="currentColor" />
              </button>
              {/* Repeat — hidden on mobile */}
              <button
                className={`hidden control-button md:grid ${repeat !== "off" ? "text-[var(--accent)]" : ""}`}
                onClick={cycleRepeat}
                aria-label="Repeat"
                title="Repeat"
              >
                {repeatIcon}
              </button>
            </div>

            {/* Volume + Lyrics — hidden on mobile */}
            <div className="hidden items-center justify-end gap-2 md:flex">
              <button
                className={`control-button ${lyricsOpen ? "text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
                onClick={() => setLyricsOpen(true)}
                aria-label="Lyrics"
                title="Lyrics"
              >
                <Mic2 size={18} />
              </button>
              <button
                className={`control-button ${
                  queueOpen ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
                }`}
                onClick={() => setQueueOpen((o) => !o)}
                aria-label="Toggle queue"
                title="Queue"
              >
                <ListMusic size={18} />
              </button>
              <button
                className="shrink-0 text-[var(--text-muted)] transition hover:text-[var(--text-main)] active:scale-95"
                onClick={toggleMute}
                aria-label={volume === 0 ? "Unmute" : "Mute"}
                title="Mute / Unmute (M)"
              >
                {getVolumeIcon()}
              </button>
              <input
                className="range volume-range w-24"
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                style={{ "--value": `${volume * 100}%` }}
                aria-label="Volume"
              />
            </div>
          </div>

          {/* Mobile: thin progress bar at bottom of player card */}
          <div className="h-0.5 w-full overflow-hidden rounded-b-[28px] bg-[var(--elevated-bg)] md:hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lyrics modal */}
      <LyricsModal
        isOpen={lyricsOpen}
        onClose={() => setLyricsOpen(false)}
        currentSong={currentSong}
      />

      {/* Queue panel */}
      <QueuePanel
        isOpen={queueOpen}
        onClose={() => setQueueOpen(false)}
      />
    </>
  );
}

function Waveform() {
  return (
    <div className="waveform">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="waveform-bar" style={{ height: `${8 + (i % 2) * 6}px` }} />
      ))}
    </div>
  );
}
