const ACCESS = "vigilo_access_token";
const REFRESH = "vigilo_refresh_token";
const USER = "vigilo_user";

export type StoredUser = {
  id: string;
  email: string;
  name: string | null;
};

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function persistSession(tokens: {
  accessToken: string;
  refreshToken: string;
  user: StoredUser;
}) {
  window.localStorage.setItem(ACCESS, tokens.accessToken);
  window.localStorage.setItem(REFRESH, tokens.refreshToken);
  window.localStorage.setItem(USER, JSON.stringify(tokens.user));
}

export function clearSession() {
  window.localStorage.removeItem(ACCESS);
  window.localStorage.removeItem(REFRESH);
  window.localStorage.removeItem(USER);
}

export function setAccessToken(token: string) {
  window.localStorage.setItem(ACCESS, token);
}
