import express from "express";
import mongoose from "mongoose";
import { authRequired } from "../middleware/auth.js";
import { Song } from "../models/Song.js";
import { User } from "../models/User.js";
import { Playlist } from "../models/Playlist.js";

const router = express.Router();

// ─── GET /api/users/me ────────────────────────────────────────────────────
// Returns the current user's full profile: name, email, favorites, recentlyPlayed
router.get("/me", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "MongoDB is required for user profiles" });
    }

    const user = await User.findById(req.user.id)
      .populate("favorites", "slug title artist album cover duration isPlayable url sourceType popularity")
      .populate("recentlyPlayed", "slug title artist album cover duration isPlayable url sourceType popularity");

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      id: String(user._id),
      name: user.name,
      email: user.email,
      favorites: user.favorites.map(normalizeSong),
      recentlyPlayed: user.recentlyPlayed.map(normalizeSong)
    });
  } catch (error) {
    return next(error);
  }
});

// ─── POST /api/users/me/favorites/:songId ─────────────────────────────────
// Toggle a song in/out of the user's favorites. Returns updated favorites array.
router.post("/me/favorites/:songId", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "MongoDB is required for favorites" });
    }

    const song = await Song.findById(req.params.songId);
    if (!song) return res.status(404).json({ message: "Song not found" });

    const user = await User.findById(req.user.id);
    const exists = user.favorites.some((id) => String(id) === String(song._id));
    user.favorites = exists
      ? user.favorites.filter((id) => String(id) !== String(song._id))
      : [...user.favorites, song._id];
    await user.save();

    return res.json({ favorites: user.favorites.map(String), added: !exists });
  } catch (error) {
    return next(error);
  }
});

// ─── POST /api/users/me/recent/:songId ───────────────────────────────────
// Add a song to the top of the user's recentlyPlayed list (max 8).
// Silent 204 if DB unavailable or invalid ID (demo mode).
router.post("/me/recent/:songId", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(204).end();
    }
    const { songId } = req.params;
    if (!mongoose.isValidObjectId(songId)) return res.status(204).end();

    const user = await User.findById(req.user.id);
    if (!user) return res.status(204).end();

    // Remove existing entry then prepend — keep max 8
    user.recentlyPlayed = [
      mongoose.Types.ObjectId.createFromHexString(songId),
      ...user.recentlyPlayed.filter((id) => String(id) !== songId)
    ].slice(0, 8);
    await user.save();

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

// ─── POST /api/users/me/playlists ─────────────────────────────────────────
// Create a new user-owned playlist (name required).
router.post("/me/playlists", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "MongoDB is required for playlists" });
    }

    const { name, description } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ message: "Playlist name is required" });
    }

    const slug = `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    const playlist = await Playlist.create({
      slug,
      name: name.trim(),
      description: description?.trim() || "",
      owner: req.user.id,
      songs: [],
      gradient: randomGradient(),
      cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=640&q=80"
    });

    return res.status(201).json({
      id: String(playlist._id),
      slug: playlist.slug,
      name: playlist.name,
      description: playlist.description,
      songs: [],
      cover: playlist.cover,
      gradient: playlist.gradient
    });
  } catch (error) {
    return next(error);
  }
});

// ─── PATCH /api/users/me/playlists/:id/songs ──────────────────────────────
// Add or remove a song from a user-owned playlist.
router.patch("/me/playlists/:id/songs", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "MongoDB is required for playlists" });
    }

    const { songId } = req.body;
    if (!songId || !mongoose.isValidObjectId(songId)) {
      return res.status(400).json({ message: "Valid songId is required" });
    }

    const playlist = await Playlist.findOne({ _id: req.params.id, owner: req.user.id });
    if (!playlist) return res.status(404).json({ message: "Playlist not found or not yours" });

    const exists = playlist.songs.some((id) => String(id) === songId);
    playlist.songs = exists
      ? playlist.songs.filter((id) => String(id) !== songId)
      : [...playlist.songs, mongoose.Types.ObjectId.createFromHexString(songId)];
    await playlist.save();

    return res.json({ songs: playlist.songs.map(String), added: !exists });
  } catch (error) {
    return next(error);
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────

function normalizeSong(song) {
  const plain = typeof song.toObject === "function" ? song.toObject() : song;
  return {
    id: String(plain._id ?? plain.slug ?? plain.id),
    slug: plain.slug ?? plain.id,
    title: plain.title,
    artist: plain.artist,
    album: plain.album ?? "Single",
    genre: plain.genre ?? "Pop",
    year: plain.year,
    url: plain.url,
    cover: plain.cover,
    duration: plain.duration,
    isPlayable: Boolean(plain.isPlayable && plain.url),
    popularity: plain.popularity ?? 50
  };
}

const GRADIENTS = [
  "from-violet-600 to-indigo-600",
  "from-emerald-600 to-teal-600",
  "from-pink-600 to-rose-600",
  "from-orange-600 to-amber-600",
  "from-sky-600 to-blue-600"
];

function randomGradient() {
  return GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];
}

export default router;
