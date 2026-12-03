import "server-only";
import { cookies } from "next/headers";
import { getBackendBaseUrl } from "@/lib/api/backend-url";
import type { MeOut, TokenOut } from "@/types/api";

export const ACCESS_TOKEN_COOKIE = "bw_access_token";
export const REFRESH_TOKEN_COOKIE = "bw_refresh_token";
export const USER_COOKIE = "bw_user";

const IS_PROD = process.env.NODE_ENV === "production";
const DEFAULT_ACCESS_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function isJwtFresh(token: string, bufferSeconds = 60): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(
      Buffer.from(padded, "base64").toString("utf8")
    ) as { exp?: number; iss?: string };
    if (payload.iss && payload.iss !== "brightway-portal") return false;
    if (!payload.exp) return true;
    return payload.exp * 1000 > Date.now() + bufferSeconds * 1000;
  } catch {
    return false;
  }
}

function sanitizeUserForCookie(user: MeOut): MeOut {
  if (
    user.photo_url &&
    (user.photo_url.startsWith("data:") || user.photo_url.length > 300)
  ) {
    return {
      ...user,
      photo_url: user.student_code
        ? `/api/v1/students/${encodeURIComponent(user.student_code)}/photo`
        : null,
    };
  }
  return user;
}

export async function setAuthCookies(tokens: TokenOut, user: MeOut): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = tokens.expires_in && tokens.expires_in > 3600 ? tokens.expires_in : DEFAULT_ACCESS_MAX_AGE;
  const safeUser = sanitizeUserForCookie(user);

  cookieStore.set(ACCESS_TOKEN_COOKIE, tokens.access_token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  const refreshToken = tokens.refresh_token || tokens.access_token;
  if (refreshToken) {
    cookieStore.set(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure: IS_PROD,
      sameSite: "lax",
      path: "/",
      maxAge: REFRESH_MAX_AGE,
    });
  }

  // Strictly httpOnly to prevent client-side cookie/role tampering
  cookieStore.set(USER_COOKIE, JSON.stringify(safeUser), {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    maxAge: REFRESH_MAX_AGE,
  });
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
  cookieStore.delete(USER_COOKIE);
}

export async function getAccessToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
}

export async function refreshAccessToken(candidateToken?: string): Promise<string | undefined> {
  const cookieStore = await cookies();
  const refreshToken =
    candidateToken ||
    cookieStore.get(REFRESH_TOKEN_COOKIE)?.value ||
    cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!refreshToken) return undefined;

  try {
    const apiBaseUrl = getBackendBaseUrl();
    const res = await fetch(`${apiBaseUrl}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    const json = await res.json();
    if (!json?.success || !json?.data?.access_token) return undefined;

    const tokens: TokenOut = json.data;
    const maxAge =
      tokens.expires_in && tokens.expires_in > 3600
        ? tokens.expires_in
        : DEFAULT_ACCESS_MAX_AGE;

    try {
      cookieStore.set(ACCESS_TOKEN_COOKIE, tokens.access_token, {
        httpOnly: true,
        secure: IS_PROD,
        sameSite: "lax",
        path: "/",
        maxAge,
      });
      if (tokens.refresh_token) {
        cookieStore.set(REFRESH_TOKEN_COOKIE, tokens.refresh_token, {
          httpOnly: true,
          secure: IS_PROD,
          sameSite: "lax",
          path: "/",
          maxAge: REFRESH_MAX_AGE,
        });
      }
      if (tokens.user) {
        cookieStore.set(USER_COOKIE, JSON.stringify(sanitizeUserForCookie(tokens.user)), {
          httpOnly: true,
          secure: IS_PROD,
          sameSite: "lax",
          path: "/",
          maxAge: REFRESH_MAX_AGE,
        });
      }
    } catch {
      // Setting cookies inside a Server Component render may be disallowed; the refreshed token is still returned for the current request.
    }

    return tokens.access_token;
  } catch {
    return undefined;
  }
}

export async function getValidAccessToken(): Promise<string | undefined> {
  const accessToken = await getAccessToken();
  if (accessToken && isJwtFresh(accessToken)) {
    return accessToken;
  }
  const refreshed = await refreshAccessToken(accessToken);
  if (refreshed) {
    return refreshed;
  }
  // If local clock or refresh endpoint had a transient network error, still return existing token if not hard-expired
  if (accessToken && isJwtFresh(accessToken, 0)) {
    return accessToken;
  }
  const fallbackRefresh = await getRefreshToken();
  if (fallbackRefresh && isJwtFresh(fallbackRefresh, 0)) {
    return fallbackRefresh;
  }
  return accessToken;
}

export async function getSessionUser(): Promise<MeOut | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(USER_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MeOut;
  } catch {
    return null;
  }
}

export async function getServerUser(): Promise<MeOut | null> {
  return getSessionUser();
}
