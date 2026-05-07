import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    cover: { type: String, required: true },
    gradient: { type: String, default: "from-emerald-400 to-green-700" },
    songs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Song" }],
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isPublic: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Playlist = mongoose.model("Playlist", playlistSchema);
