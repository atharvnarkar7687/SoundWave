import express from "express";
import mongoose from "mongoose";
import { Playlist } from "../models/Playlist.js";
import { demoPlaylists, demoSongs } from "../data/seedSongs.js";
import { authRequired } from "../middleware/auth.js";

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

function normalizePlaylist(req, playlist) {
  const plain = typeof playlist.toObject === "function" ? playlist.toObject() : playlist;
  const songs = (plain.songs ?? []).map((songId) => {
    if (typeof songId === "object" && songId.title) return normalizeSong(req, songId);
    const song = demoSongs.find((item) => item.slug === songId);
    return song ? normalizeSong(req, song) : null;
  }).filter(Boolean);

  return {
    id: String(plain._id ?? plain.slug ?? plain.id),
    slug: plain.slug ?? plain.id,
    name: plain.name,
    description: plain.description,
    cover: assetUrl(req, plain.cover),
    gradient: plain.gradient,
    songs,
    playableCount: songs.filter((song) => song.isPlayable).length
  };
}

router.get("/", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const playlists = await Playlist.find({ isPublic: true })
        .populate("songs")
        .sort({ createdAt: -1 });
      return res.json(playlists.map((playlist) => normalizePlaylist(req, playlist)));
    }

    return res.json(demoPlaylists.map((playlist) => normalizePlaylist(req, playlist)));
  } catch (error) {
    return next(error);
  }
});

router.post("/", authRequired, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "MongoDB is required to create playlists" });
    }

    const playlist = await Playlist.create({
      ...req.body,
      slug: req.body.slug ?? `${req.user.id}-${Date.now()}`,
      owner: req.user.id,
      isPublic: false
    });

    return res.status(201).json(normalizePlaylist(req, playlist));
  } catch (error) {
    return next(error);
  }
});

export default router;
