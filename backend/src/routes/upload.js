import express from "express";
import mongoose from "mongoose";
import { Song } from "../models/Song.js";
import { uploadSongFiles, uploadBufferToCloudinary } from "../config/cloudinary.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

// ─── POST /api/upload/song ─────────────────────────────────────────────────
// Upload a new song (audio + cover) to Cloudinary and save metadata in MongoDB.
// Requires: multipart/form-data with fields:
//   audio (file)  — required MP3/WAV/OGG/FLAC/AAC/M4A (max 50MB)
//   cover (file)  — optional image (max 5MB); falls back to a default if missing
//   title         — required
//   artist        — required
//   album         — optional (default "Single")
//   genre         — optional (default "Pop")
//   year          — optional (default current year)
// ─────────────────────────────────────────────────────────────────────────────
router.post("/song", authRequired, (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "MongoDB is required for song upload" });
  }

  uploadSongFiles(req, res, async (multerError) => {
    if (multerError) {
      return res.status(400).json({ message: `Upload error: ${multerError.message}` });
    }

    try {
      const { title, artist, album, genre, year } = req.body;

      // Validate required fields
      if (!title?.trim() || !artist?.trim()) {
        return res.status(400).json({ message: "Title and artist are required" });
      }
      if (!req.files?.audio?.[0]) {
        return res.status(400).json({ message: "An audio file is required" });
      }

      // Upload audio buffer to Cloudinary
      const audioResult = await uploadBufferToCloudinary(req.files.audio[0].buffer, {
        folder: "spotify-clone/audio",
        resource_type: "video", // Cloudinary uses 'video' for audio
        public_id: `${Date.now()}-${title.trim().toLowerCase().replace(/\s+/g, "-")}`,
        allowed_formats: ["mp3", "wav", "ogg", "flac", "aac", "m4a"]
      });

      // Upload cover buffer to Cloudinary (if provided)
      let coverUrl = "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=640&q=80";
      if (req.files?.cover?.[0]) {
        const coverResult = await uploadBufferToCloudinary(req.files.cover[0].buffer, {
          folder: "spotify-clone/covers",
          resource_type: "image",
          public_id: `cover-${Date.now()}`,
          transformation: [{ width: 640, height: 640, crop: "fill", quality: "auto" }]
        });
        coverUrl = coverResult.secure_url;
      }

      // Build a unique slug from artist + title + timestamp
      const rawSlug = `${artist}-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const slug = `${rawSlug}-${Date.now()}`;

      // Create Song document in MongoDB
      const song = await Song.create({
        slug,
        title: title.trim(),
        artist: artist.trim(),
        album: album?.trim() || "Single",
        genre: genre?.trim() || "Pop",
        year: year ? Number(year) : new Date().getFullYear(),
        url: audioResult.secure_url,
        cover: coverUrl,
        duration: Math.round(audioResult.duration || 0),
        isPlayable: true,
        sourceType: "local",
        popularity: 60
      });

      return res.status(201).json({
        message: "Song uploaded successfully",
        song: {
          id: String(song._id),
          slug: song.slug,
          title: song.title,
          artist: song.artist,
          album: song.album,
          genre: song.genre,
          year: song.year,
          url: song.url,
          cover: song.cover,
          duration: song.duration,
          isPlayable: song.isPlayable
        }
      });
    } catch (error) {
      return next(error);
    }
  });
});

// ─── PATCH /api/upload/play/:id ───────────────────────────────────────────
// Increment the playCount of a song by 1. Called by the frontend on each play.
// Non-destructive: if song doesn't exist in DB (demo mode), returns 204 silently.
// ─────────────────────────────────────────────────────────────────────────────
router.patch("/play/:id", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Demo mode — silently ignore, don't break the frontend
      return res.status(204).end();
    }

    const songId = req.params.id;
    if (!mongoose.isValidObjectId(songId)) {
      return res.status(204).end(); // Demo song IDs are not ObjectIds
    }

    await Song.findByIdAndUpdate(songId, { $inc: { playCount: 1 } });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

// ─── GET /api/upload/trending ─────────────────────────────────────────────
// Returns the top 20 most-played songs from MongoDB.
// Falls back to demo data sorted by popularity if DB is unavailable.
// ─────────────────────────────────────────────────────────────────────────────
router.get("/trending", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const songs = await Song.find({ playCount: { $gt: 0 } })
        .sort({ playCount: -1 })
        .limit(20);

      // If no songs have been played yet, fall back to popularity
      if (!songs.length) {
        const popular = await Song.find().sort({ popularity: -1 }).limit(20);
        return res.json(popular.map((s) => normalizeSong(req, s)));
      }

      return res.json(songs.map((s) => normalizeSong(req, s)));
    }

    // Demo fallback
    const { demoSongs } = await import("../data/seedSongs.js");
    const sorted = [...demoSongs].sort((a, b) => b.popularity - a.popularity).slice(0, 20);
    return res.json(sorted.map((s) => normalizeSong(req, s)));
  } catch (error) {
    return next(error);
  }
});

function assetUrl(req, path) {
  if (!path) return path;
  if (path.startsWith("http")) return path;
  return `${req.protocol}://${req.get("host")}${path}`;
}

function normalizeSong(req, song) {
  const plain = typeof song.toObject === "function" ? song.toObject() : song;
  return {
    id: String(plain._id ?? plain.slug ?? plain.id),
    slug: plain.slug ?? plain.id,
    title: plain.title,
    artist: plain.artist,
    album: plain.album ?? "Single",
    genre: plain.genre ?? "Pop",
    year: plain.year,
    url: assetUrl(req, plain.url),
    cover: assetUrl(req, plain.cover),
    duration: plain.duration,
    isPlayable: Boolean(plain.isPlayable && plain.url),
    playCount: plain.playCount ?? 0,
    popularity: plain.popularity ?? 50
  };
}

export default router;
