import { Song } from "../models/Song.js";
import { Playlist } from "../models/Playlist.js";
import { demoPlaylists, demoSongs } from "./seedSongs.js";

export async function seedDatabase() {
  const songBySlug = new Map();

  for (const song of demoSongs) {
    const createdSong = await Song.findOneAndUpdate(
      { slug: song.slug },
      { $set: song },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    songBySlug.set(song.slug, createdSong._id);
  }

  for (const playlist of demoPlaylists) {
    await Playlist.findOneAndUpdate(
      { slug: playlist.slug },
      {
        $set: {
          ...playlist,
          songs: playlist.songs.map((songId) => songBySlug.get(songId)).filter(Boolean),
          isPublic: true
        }
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }

  console.log(`Seeded ${demoSongs.length} songs and ${demoPlaylists.length} playlists`);
}
