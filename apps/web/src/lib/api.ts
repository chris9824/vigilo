import { parseContentDispositionFilename } from "./content-disposition";
import {
  clearSession,
  getStoredAccessToken,
  getStoredRefreshToken,
  persistSession,
  setAccessToken,
  type StoredUser,
} from "./storage";
import type { AuthTokensResponse } from "./types";

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:3001"
  );
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function messageFromPayload(payload: unknown): string {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const m = (payload as { message: unknown }).message;
    if (typeof m === "string") return m;
    if (Array.isArray(m) && m.every((x) => typeof x === "string")) {
      return m.join(", ");
    }
  }
  return "Erreur inattendue";
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refresh = getStoredRefreshToken();
    if (!refresh) return null;

    const res = await fetch(`${getBaseUrl()}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });

    const data = (await parseJsonSafe(res)) as AuthTokensResponse | null;
    if (!res.ok || !data?.accessToken || !data?.refreshToken || !data?.user) {
      clearSession();
      return null;
    }

    persistSession({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user as StoredUser,
    });
    return data.accessToken;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

type FetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

/**
 * Client HTTP vers l’API Vigilo (JWT + refresh automatique sur 401).
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { body, auth = true, headers: initHeaders, ...rest } = options;
  const url = path.startsWith("http") ? path : `${getBaseUrl()}${path}`;

  const serializedBody =
    body !== undefined && !(body instanceof FormData)
      ? JSON.stringify(body)
      : undefined;

  let bearer = auth ? getStoredAccessToken() : null;

  const doRequest = async (access: string | null) => {
    const headers = new Headers(initHeaders);
    if (serializedBody !== undefined) {
      headers.set("Content-Type", "application/json");
    }
    if (auth && access) {
      headers.set("Authorization", `Bearer ${access}`);
    }

    return fetch(url, {
      ...rest,
      headers,
      body:
        serializedBody !== undefined
          ? serializedBody
          : (body as BodyInit | undefined),
    });
  };

  let res = await doRequest(bearer);

  if (res.status === 401 && auth) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      setAccessToken(newAccess);
      bearer = newAccess;
      res = await doRequest(newAccess);
    }
  }

  const payload = await parseJsonSafe(res);

  if (!res.ok) {
    const msg =
      typeof payload === "object" && payload !== null
        ? messageFromPayload(payload)
        : `Erreur HTTP ${res.status}`;
    throw new ApiError(msg, res.status, payload);
  }

  return payload as T;
}

/**
 * Réponse binaire (ex. PDF) avec la même gestion JWT / refresh que `apiFetch`.
 * Retourne le nom de fichier issu de Content-Disposition si présent.
 */
export async function apiFetchBlob(
  path: string,
  options: Omit<FetchOptions, "body"> = {},
): Promise<{ blob: Blob; filename: string | null }> {
  const { auth = true, headers: initHeaders, ...rest } = options;
  const url = path.startsWith("http") ? path : `${getBaseUrl()}${path}`;

  let bearer = auth ? getStoredAccessToken() : null;

  const doRequest = async (access: string | null) => {
    const headers = new Headers(initHeaders);
    if (auth && access) {
      headers.set("Authorization", `Bearer ${access}`);
    }
    return fetch(url, {
      ...rest,
      headers,
    });
  };

  let res = await doRequest(bearer);

  if (res.status === 401 && auth) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      setAccessToken(newAccess);
      bearer = newAccess;
      res = await doRequest(newAccess);
    }
  }

  if (!res.ok) {
    const payload = await parseJsonSafe(res);
    const msg =
      typeof payload === "object" && payload !== null
        ? messageFromPayload(payload)
        : `Erreur HTTP ${res.status}`;
    throw new ApiError(msg, res.status, payload);
  }

  const filename = parseContentDispositionFilename(
    res.headers.get("content-disposition"),
  );
  const blob = await res.blob();
  return { blob, filename };
}

/**
 * Télécharge le rapport PDF généré côté serveur (POST …/report/pdf).
 */
export async function downloadAssessmentPdf(assessmentId: string): Promise<void> {
  const { blob, filename } = await apiFetchBlob(
    `/api/assessments/${assessmentId}/report/pdf`,
    { method: "POST" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename?.trim() || "Vigilo_Rapport.pdf";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<AuthTokensResponse> {
  return apiFetch<AuthTokensResponse>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: { email, password },
  });
}

export async function registerRequest(
  email: string,
  password: string,
  name?: string,
): Promise<AuthTokensResponse> {
  return apiFetch<AuthTokensResponse>("/api/auth/register", {
    method: "POST",
    auth: false,
    body: { email, password, name },
  });
}
