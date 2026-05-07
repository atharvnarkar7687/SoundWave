import express from "express";
import mongoose from "mongoose";
import { Song } from "../models/Song.js";
import { demoSongs } from "../data/seedSongs.js";

const router = express.Router();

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
    album: plain.album,
    genre: plain.genre,
    year: plain.year,
    url: assetUrl(req, plain.url),
    cover: assetUrl(req, plain.cover),
    duration: plain.duration,
    isPlayable: Boolean(plain.isPlayable && plain.url),
    sourceType: plain.sourceType ?? "catalog",
    popularity: plain.popularity ?? 50
  };
}

function songMatches(song, { q, artist, genre, playable }) {
  return (
    (!q ||
      song.title.toLowerCase().includes(q) ||
      song.artist.toLowerCase().includes(q) ||
      song.album.toLowerCase().includes(q) ||
      song.genre.toLowerCase().includes(q)) &&
    (!artist || song.artist.toLowerCase() === String(artist).toLowerCase()) &&
    (!genre || song.genre.toLowerCase() === String(genre).toLowerCase()) &&
    (playable === undefined || String(song.isPlayable) === String(playable))
  );
}

router.get("/meta", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const [artists, genres, total, playable] = await Promise.all([
        Song.distinct("artist"),
        Song.distinct("genre"),
        Song.countDocuments(),
        Song.countDocuments({ isPlayable: true })
      ]);
      return res.json({
        total,
        playable,
        catalog: total - playable,
        artists: artists.sort(),
        genres: genres.sort()
      });
    }

    const artists = [...new Set(demoSongs.map((song) => song.artist))].sort();
    const genres = [...new Set(demoSongs.map((song) => song.genre))].sort();
    const playable = demoSongs.filter((song) => song.isPlayable).length;
    return res.json({
      total: demoSongs.length,
      playable,
      catalog: demoSongs.length - playable,
      artists,
      genres
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { search, artist, genre, playable, limit = 150 } = req.query;
    const maxLimit = Math.min(Number(limit) || 150, 250);

    if (mongoose.connection.readyState === 1) {
      const filter = {};
      if (search) filter.$text = { $search: String(search) };
      if (artist) filter.artist = new RegExp(`^${String(artist).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      if (genre) filter.genre = new RegExp(`^${String(genre).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      if (playable === "true") filter.isPlayable = true;
      if (playable === "false") filter.isPlayable = false;
      const songs = await Song.find(filter).sort({ isPlayable: -1, popularity: -1, title: 1 }).limit(maxLimit);
      return res.json(songs.map((song) => normalizeSong(req, song)));
    }

    const q = String(search ?? "").toLowerCase();
    const songs = demoSongs
      .filter((song) => songMatches(song, { q, artist, genre, playable }))
      .sort((a, b) => Number(b.isPlayable) - Number(a.isPlayable) || b.popularity - a.popularity);
    return res.json(songs.slice(0, maxLimit).map((song) => normalizeSong(req, song)));
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const song = mongoose.isValidObjectId(req.params.id)
        ? await Song.findById(req.params.id)
        : await Song.findOne({ slug: req.params.id });
      if (!song) return res.status(404).json({ message: "Song not found" });
      return res.json(normalizeSong(req, song));
    }

    const song = demoSongs.find((item) => item.slug === req.params.id);
    if (!song) return res.status(404).json({ message: "Song not found" });
    return res.json(normalizeSong(req, song));
  } catch (error) {
    return next(error);
  }
});

export default router;
