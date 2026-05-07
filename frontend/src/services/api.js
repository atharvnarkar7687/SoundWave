const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

// For multipart/form-data uploads — do NOT set Content-Type
// (browser sets it automatically with the correct boundary)
async function requestFormData(path, formData, token) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || "Upload failed");
  }

  return data;
}

export const api = {
  songs(params = {}) {
    const normalized = typeof params === "string" ? { search: params } : params;
    const query = new URLSearchParams(
      Object.entries(normalized).filter(([, value]) => value !== "" && value !== undefined && value !== null)
    ).toString();
    return request(`/songs${query ? `?${query}` : ""}`);
  },

  songMeta() {
    return request("/songs/meta");
  },

  song(id) {
    return request(`/songs/${id}`);
  },

  playlists() {
    return request("/playlists");
  },

  login(payload) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  register(payload) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },

  // ── Phase 2 ──────────────────────────────────────────────────────────────

  // Upload a song (audio + optional cover + metadata) to the backend → Cloudinary
  // token: JWT from localStorage (set in Phase 3; for now pass null if not logged in)
  uploadSong(formData, token = null) {
    return requestFormData("/upload/song", formData, token);
  },

  // Get top 20 most-played songs (trending)
  trending() {
    return request("/upload/trending");
  },

  // Silently record a play (fire-and-forget, never throws)
  recordPlay(songId) {
    if (!songId) return;
    fetch(`${API_URL}/upload/play/${songId}`, { method: "PATCH" }).catch(() => {});
  },

  // ── Phase 3 ──────────────────────────────────────────────────────────────

  // Get the logged-in user's full profile (favorites + recentlyPlayed)
  getMe(token) {
    if (!token) return Promise.resolve(null);
    return request("/users/me", { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
  },

  // Toggle a song in/out of server-side favorites (fire-and-forget safe)
  syncFavorite(songId, token) {
    if (!songId || !token) return Promise.resolve(null);
    return request(`/users/me/favorites/${songId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => null);
  },

  // Persist a recently played song to the server (silent, fire-and-forget)
  syncRecent(songId, token) {
    if (!songId || !token) return;
    fetch(`${API_URL}/users/me/recent/${songId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
  },

  // Create a new user playlist
  createPlaylist(name, description, token) {
    if (!token) return Promise.reject(new Error("Login required"));
    return request("/users/me/playlists", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, description })
    });
  },

  // Add/remove a song from a user playlist
  togglePlaylistSong(playlistId, songId, token) {
    if (!token) return Promise.reject(new Error("Login required"));
    return request(`/users/me/playlists/${playlistId}/songs`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ songId })
    });
  },

  // ── Phase 4 ──────────────────────────────────────────────────────────────

  // Get all songs by a specific artist
  songsByArtist(artist) {
    const query = new URLSearchParams({ artist, limit: 150 }).toString();
    return request(`/songs?${query}`);
  },

  // Get all songs in a specific genre
  songsByGenre(genre) {
    const query = new URLSearchParams({ genre, limit: 150 }).toString();
    return request(`/songs?${query}`);
  },

  // Get top-charts (alias for trending but via the upload route)
  topCharts() {
    return request("/upload/trending");
  }
};
