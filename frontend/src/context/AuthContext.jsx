import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

// Read persisted session from localStorage
function getSavedSession() {
  try {
    const token = localStorage.getItem("spotify-clone-token");
    const user = JSON.parse(localStorage.getItem("spotify-clone-user") || "null");
    if (token && user) return { token, user };
  } catch {}
  return null;
}

export function AuthProvider({ children }) {
  const saved = getSavedSession();
  const [token, setToken] = useState(saved?.token || null);
  const [user, setUser] = useState(saved?.user || null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(Boolean(saved?.token));

  // On mount, validate the saved token by hitting /api/auth/me (JWT decode only — no DB needed)
  useEffect(() => {
    if (!token) { setIsLoadingProfile(false); return; }
    setIsLoadingProfile(true);
    // Use /auth/me which only decodes JWT (works even in demo/no-DB mode)
    fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.ok ? r.json() : null)
      .then((profile) => {
        if (profile) {
          setUser(profile);
          localStorage.setItem("spotify-clone-user", JSON.stringify(profile));
        } else {
          // Token expired or invalid — log out silently
          clearSession();
        }
      })
      .catch(() => clearSession())
      .finally(() => setIsLoadingProfile(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveSession(newToken, newUser) {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("spotify-clone-token", newToken);
    localStorage.setItem("spotify-clone-user", JSON.stringify(newUser));
  }

  function clearSession() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("spotify-clone-token");
    localStorage.removeItem("spotify-clone-user");
  }

  const login = useCallback(async (payload) => {
    const data = await api.login(payload);
    saveSession(data.token, data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.register(payload);
    saveSession(data.token, data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, []);

  const isLoggedIn = Boolean(token && user);

  return (
    <AuthContext.Provider value={{ token, user, isLoggedIn, isLoadingProfile, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
