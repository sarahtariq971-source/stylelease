// Fetch wrapper for the FastAPI backend: base URL, access token, one refresh on 401, error shape.
// The access token lives only in memory; the refresh token is an httpOnly cookie the browser sends.

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
    public data: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

let accessToken: string | null = null;
let refreshHandler: (() => Promise<boolean>) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

// The auth provider registers how to refresh, so an expired access token is renewed once and retried.
export function onRefreshNeeded(handler: (() => Promise<boolean>) | null) {
  refreshHandler = handler;
}

type Options = { method?: string; body?: unknown; form?: FormData; retry?: boolean };

export async function api<T>(path: string, { method = "GET", body, form, retry = true }: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      credentials: "include",
    });
  } catch {
    throw new ApiError(0, "NETWORK", "We couldn't reach StyleLease. Check your connection and try again.");
  }
  if (res.status === 401 && retry && accessToken && refreshHandler && (await refreshHandler())) {
    return api<T>(path, { method, body, form, retry: false });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const { detail, code, fields, ...rest } = data as Record<string, unknown>;
    throw new ApiError(
      res.status,
      typeof code === "string" ? code : "ERROR",
      typeof detail === "string" ? detail : "Something went wrong. Please try again.",
      (fields as Record<string, string>) ?? {},
      rest,
    );
  }
  return data as T;
}

// Private files (condition photos, SRDS 4.2 items 8 and 15; admin CSV exports) need the access
// token, which an <img> tag or a plain link cannot send, so they are fetched here and used from a
// local object URL.
export async function apiFile(path: string, retry = true): Promise<string> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    credentials: "include",
  }).catch(() => null);
  if (res?.status === 401 && retry && refreshHandler && (await refreshHandler())) return apiFile(path, false);
  if (!res?.ok) throw new ApiError(res?.status ?? 0, "FILE", "This file couldn't be loaded. Try again.");
  return URL.createObjectURL(await res.blob());
}

// Saves a private file (an admin CSV export) under the given name.
export async function downloadFile(path: string, name: string) {
  const url = await apiFile(path);
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  URL.revokeObjectURL(url);
}
