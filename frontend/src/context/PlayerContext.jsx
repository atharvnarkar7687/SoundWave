import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";

const PlayerContext = createContext(null);

const savedVolume = Number(localStorage.getItem("spotify-clone-volume") ?? 0.8);
const savedFavorites = JSON.parse(localStorage.getItem("spotify-clone-favorites") ?? "[]");
const savedRecent = JSON.parse(localStorage.getItem("spotify-clone-recent") ?? "[]");

export function PlayerProvider({ children }) {
  const { token, isLoggedIn } = useAuth();
  const audioRef = useRef(new Audio());
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(Number.isFinite(savedVolume) ? savedVolume : 0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState("off");
  const [favorites, setFavorites] = useState(savedFavorites);
  const [recentlyPlayed, setRecentlyPlayed] = useState(savedRecent);

  const currentSong = queue[currentIndex] || null;

  // When user logs in/out — sync their server-side favorites into local state
  useEffect(() => {
    if (!isLoggedIn || !token) return;
    api.getMe(token).then((profile) => {
      if (!profile) return;
      const ids = (profile.favorites || []).map((s) => String(s.id ?? s._id ?? s));
      setFavorites(ids);
      localStorage.setItem("spotify-clone-favorites", JSON.stringify(ids));
      // Also restore recently played from server if available
      if (profile.recentlyPlayed?.length) {
        setRecentlyPlayed(profile.recentlyPlayed);
      }
    }).catch(() => {});
  }, [isLoggedIn, token]);

  const persistRecent = useCallback((song) => {
    if (!song) return;
    setRecentlyPlayed((items) => {
      const nextItems = [song, ...items.filter((item) => item.id !== song.id)].slice(0, 8);
      localStorage.setItem("spotify-clone-recent", JSON.stringify(nextItems));
      return nextItems;
    });
  }, []);

  const playSong = useCallback((song, songs = queue) => {
    if (!song?.isPlayable || !song.url) return false;
    const nextQueue = (songs.length ? songs : [song]).filter((item) => item.isPlayable && item.url);
    const index = Math.max(0, nextQueue.findIndex((item) => item.id === song.id));
    if (!nextQueue.length) return false;
    setQueue(nextQueue);
    setCurrentIndex(index);
    persistRecent(song);
    setIsPlaying(true);
    // Phase 2: record play for trending
    api.recordPlay(song.id);
    // Phase 3: persist recently played to server if logged in
    if (isLoggedIn && token) api.syncRecent(song.id, token);
    return true;
  }, [isLoggedIn, persistRecent, queue, token]);

  const togglePlay = useCallback(() => {
    if (!currentSong && queue.length) {
      setCurrentIndex(0);
      setIsPlaying(true);
      return;
    }
    if (currentSong) setIsPlaying((value) => !value);
  }, [currentSong, queue]);

  const next = useCallback(() => {
    if (!queue.length) return;
    if (shuffle && queue.length > 1) {
      let randomIndex = currentIndex;
      while (randomIndex === currentIndex) {
        randomIndex = Math.floor(Math.random() * queue.length);
      }
      setCurrentIndex(randomIndex);
      persistRecent(queue[randomIndex]);
      setIsPlaying(true);
      return;
    }

    const isLast = currentIndex >= queue.length - 1;
    const nextIndex = isLast ? 0 : currentIndex + 1;
    if (isLast && repeat === "off") {
      setIsPlaying(false);
      return;
    }
    setCurrentIndex(nextIndex);
    persistRecent(queue[nextIndex]);
    setIsPlaying(true);
  }, [currentIndex, persistRecent, queue, repeat, shuffle]);

  const previous = useCallback(() => {
    if (!queue.length) return;
    const audio = audioRef.current;
    if (audio.currentTime > 4) {
      audio.currentTime = 0;
      return;
    }
    const prevIndex = currentIndex <= 0 ? queue.length - 1 : currentIndex - 1;
    setCurrentIndex(prevIndex);
    persistRecent(queue[prevIndex]);
    setIsPlaying(true);
  }, [currentIndex, persistRecent, queue]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || 0));
    setCurrentTime(audio.currentTime);
  }, []);

  const seekBy = useCallback((seconds) => {
    seek(audioRef.current.currentTime + seconds);
  }, [seek]);

  const setVolume = useCallback((nextVolume) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    localStorage.setItem("spotify-clone-volume", String(clamped));
  }, []);

  const setVolumeRelative = useCallback((delta) => {
    setVolume(volume + delta);
  }, [setVolume, volume]);

  const toggleFavorite = useCallback((songId) => {
    setFavorites((items) => {
      const nextItems = items.includes(songId)
        ? items.filter((id) => id !== songId)
        : [...items, songId];
      localStorage.setItem("spotify-clone-favorites", JSON.stringify(nextItems));
      return nextItems;
    });
    // Phase 3: sync to server if logged in
    if (isLoggedIn && token) api.syncFavorite(songId, token);
  }, [isLoggedIn, token]);

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;
    if (!currentSong.isPlayable || !currentSong.url) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (audio.src !== currentSong.url) {
      audio.src = currentSong.url;
      audio.load();
      setCurrentTime(0);
    }

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;

    function updateTime() {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || currentSong?.duration || 0);
    }

    function onEnded() {
      if (!currentSong?.isPlayable) {
        setIsPlaying(false);
        return;
      }
      if (repeat === "one") {
        audio.currentTime = 0;
        audio.play().catch(() => setIsPlaying(false));
        return;
      }
      next();
    }

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateTime);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateTime);
      audio.removeEventListener("ended", onEnded);
    };
  }, [currentSong, next, repeat]);

  const value = useMemo(() => ({
    queue,
    currentSong,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    shuffle,
    repeat,
    favorites,
    recentlyPlayed,
    playSong,
    togglePlay,
    next,
    previous,
    seek,
    seekBy,
    setVolume,
    setVolumeRelative,
    setShuffle,
    setRepeat,
    toggleFavorite
  }), [
    currentIndex,
    currentSong,
    currentTime,
    duration,
    favorites,
    isPlaying,
    next,
    playSong,
    previous,
    queue,
    recentlyPlayed,
    repeat,
    seek,
    seekBy,
    setVolume,
    setVolumeRelative,
    shuffle,
    toggleFavorite,
    togglePlay,
    volume
  ]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used inside PlayerProvider");
  return context;
}
