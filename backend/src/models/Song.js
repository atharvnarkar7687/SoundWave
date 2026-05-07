import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    artist: { type: String, required: true, trim: true },
    album: { type: String, default: "Single", trim: true },
    genre: { type: String, default: "Pop", trim: true },
    year: { type: Number, min: 1900, max: 2100 },
    url: { type: String, default: "" },
    lyrics: { type: String, default: "" },
    cover: { type: String, required: true },
    duration: { type: Number, required: true, min: 0 },
    isPlayable: { type: Boolean, default: false },
    sourceType: {
      type: String,
      enum: ["local", "licensed", "catalog"],
      default: "catalog"
    },
    popularity: { type: Number, default: 50, min: 0, max: 100 },
    playCount: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

songSchema.index({ title: "text", artist: "text" });
songSchema.index({ artist: 1, genre: 1, isPlayable: 1 });

export const Song = mongoose.model("Song", songSchema);
