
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
// Browser sets it automatically with the correct boundary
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
    const normalized =
      typeof params === "string" ? { search: params } : params;

    const query = new URLSearchParams(
      Object.entries(normalized).filter(
        ([, value]) =>
          value !== "" && value !== undefined && value !== null
      )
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

  // ── Phase 2 ──────────────────────────────────────────────

  uploadSong(formData, token = null) {
    return requestFormData("/upload/song", formData, token);
  },

  trending() {
    return request("/upload/trending");
  },

  recordPlay(songId) {
    if (!songId) return;

    fetch(`${API_URL}/upload/play/${songId}`, {
      method: "PATCH"
    }).catch(() => {});
  },

  // ── Phase 3 ──────────────────────────────────────────────

  getMe(token) {
    if (!token) return Promise.resolve(null);

    return request("/users/me", {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => null);
  },

  syncFavorite(songId, token) {
    if (!songId || !token) return Promise.resolve(null);

    return request(`/users/me/favorites/${songId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => null);
  },

  syncRecent(songId, token) {
    if (!songId || !token) return;

    fetch(`${API_URL}/users/me/recent/${songId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
  },

  createPlaylist(name, description, token) {
    if (!token) return Promise.reject(new Error("Login required"));

    return request("/users/me/playlists", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, description })
    });
  },

  togglePlaylistSong(playlistId, songId, token) {
    if (!token) return Promise.reject(new Error("Login required"));

    return request(`/users/me/playlists/${playlistId}/songs`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ songId })
    });
  },

  // ── Phase 4 ──────────────────────────────────────────────

  songsByArtist(artist) {
    const query = new URLSearchParams({
      artist,
      limit: 150
    }).toString();

    return request(`/songs?${query}`);
  },

  songsByGenre(genre) {
    const query = new URLSearchParams({
      genre,
      limit: 150
    }).toString();

    return request(`/songs?${query}`);
  },

  topCharts() {
    return request("/upload/trending");
  },

  // ── Phase 5: Gemini AI Assistant ─────────────────────────

  aiChat(message) {
    return request("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message })
    });
  }
};
