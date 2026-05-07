import { Pause, Play } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";

export default function PlaylistGrid({ playlists, songs, onOpenPlaylist }) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer();

  function onPlayPlaylist(event, playlist) {
    event.stopPropagation();
    const playlistSongs = (playlist.songs.length ? playlist.songs : songs).filter(
      (song) => song.isPlayable && song.url
    );
    if (!playlistSongs.length) return;

    const isCurrent = playlistSongs.some((song) => song.id === currentSong?.id);
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(playlistSongs[0], playlistSongs);
    }
  }

  return (
    <section className="mb-9">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-zinc-500">Made for you</p>
          <h2 className="text-2xl font-black md:text-3xl">Featured playlists</h2>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {playlists.map((playlist, index) => {
          const isCurrent = playlist.songs.some((song) => song.id === currentSong?.id);
          const playableCount = playlist.songs.filter((song) => song.isPlayable && song.url).length;

          return (
            <article
              key={playlist.id}
              className={`group relative cursor-pointer overflow-hidden rounded-[28px] border border-[var(--border-color)] bg-gradient-to-br ${playlist.gradient} p-[1px] transition duration-300 hover:-translate-y-1 hover:shadow-glow animate-slide-up`}
              style={{ animationDelay: `${index * 80}ms`, animationFillMode: "both" }}
              onClick={() => onOpenPlaylist(playlist)}
            >
              <div className="h-full rounded-[27px] bg-black/45 p-4 backdrop-blur-xl">
                <div className="flex gap-4">
                  <img
                    className="h-24 w-24 rounded-2xl object-cover shadow-2xl transition duration-300 group-hover:scale-[1.04]"
                    src={playlist.cover}
                    alt=""
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">Playlist</p>
                      {isCurrent && isPlaying && (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          <span className="h-1.5 w-1.5 animate-bounce-soft rounded-full bg-emerald-400" />
                          Playing
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 truncate text-2xl font-black">{playlist.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/70">{playlist.description}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <p className="text-sm font-semibold text-white/70">
                    {playlist.songs.length} tracks - {playableCount} playable
                  </p>
                  <button
                    className="grid h-12 w-12 place-items-center rounded-full bg-emerald-400 text-black shadow-glow transition duration-200 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/40 disabled:shadow-none"
                    onClick={(event) => onPlayPlaylist(event, playlist)}
                    disabled={playableCount === 0}
                    aria-label={`Play ${playlist.name}`}
                  >
                    {isCurrent && isPlaying ? (
                      <Pause size={21} fill="currentColor" />
                    ) : (
                      <Play size={21} fill="currentColor" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
