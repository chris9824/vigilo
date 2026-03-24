"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { clearSession, getStoredUser, persistSession } from "@/lib/storage";
import type { StoredUser } from "@/lib/storage";
import { apiFetch } from "@/lib/api";
import type { AuthTokensResponse } from "@/lib/types";

type AuthContextValue = {
  user: StoredUser | null;
  loading: boolean;
  setSession: (data: AuthTokensResponse) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getStoredUser();
    setUser(u);
    setLoading(false);
  }, []);

  const setSession = useCallback((data: AuthTokensResponse) => {
    persistSession({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user as StoredUser,
    });
    setUser(data.user as StoredUser);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const me = await apiFetch<StoredUser>("/api/auth/me");
      setUser(me);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("vigilo_user", JSON.stringify(me));
      }
    } catch {
      logout();
    }
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      loading,
      setSession,
      logout,
      refreshProfile,
    }),
    [user, loading, setSession, logout, refreshProfile],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }
  return ctx;
}
