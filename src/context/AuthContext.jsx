import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api, storeToken } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api("/auth/me")
      .then((data) => {
        if (!cancelled) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    storeToken(data?.token);
    setUser(data?.user ?? null);
    return data?.user ?? null;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const data = await api("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });
    storeToken(data?.token);
    setUser(data?.user ?? null);
    return data?.user ?? null;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Clear local session even if the server call fails.
    }
    storeToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const data = await api("/auth/me");
    setUser(data?.user ?? null);
    return data?.user ?? null;
  }, []);

  const updateProfile = useCallback(async (values) => {
    const data = await api("/auth/profile", { method: "PUT", body: values });
    setUser(data?.user ?? null);
    return data?.user ?? null;
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile: user,
      session: user ? { user } : null,
      loading,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
    }),
    [user, loading, login, register, logout, refreshProfile, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
