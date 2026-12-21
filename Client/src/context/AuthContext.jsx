import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { STORAGE_KEYS } from "../config/defaults";

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readStoredToken = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.token);
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);
  const [checking, setChecking] = useState(() => Boolean(readStoredToken()));

  const persistSession = useCallback((newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    try {
      localStorage.setItem(STORAGE_KEYS.token, newToken);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));
    } catch {
      // ignore storage errors
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener("mk:unauthorized", onUnauthorized);
    return () => window.removeEventListener("mk:unauthorized", onUnauthorized);
  }, [logout]);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const storedToken = readStoredToken();
      if (!storedToken) {
        if (active) setChecking(false);
        return;
      }
      try {
        const res = await api.me();
        if (!active) return;
        if (res?.user) {
          if (res.user.role !== "main") {
            logout();
            return;
          }
          setUser(res.user);
          localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(res.user));
        }
      } catch (err) {
        if (!active) return;
        // Clear session only if token is actually invalid (401)
        if (err?.status === 401) {
          logout();
        }
      } finally {
        if (active) setChecking(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [logout]);

  const isMainAdmin = user?.role === "main";
  const isAuthenticated = Boolean(token && user && isMainAdmin);

  const value = useMemo(
    () => ({
      token,
      user,
      checking,
      isAuthenticated,
      isMainAdmin,
      persistSession,
      logout,
    }),
    [token, user, checking, isAuthenticated, isMainAdmin, persistSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
