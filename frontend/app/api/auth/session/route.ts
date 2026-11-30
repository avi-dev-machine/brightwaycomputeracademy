import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getServerUser,
  getValidAccessToken,
  refreshAccessToken,
} from "@/lib/auth/server-session";
import { getBackendBaseUrl } from "@/lib/api/backend-url";
import type { MeOut, Role } from "@/types/api";

const API_BASE_URL = getBackendBaseUrl();

function decodeUserFromJwt(token: string): MeOut | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(
      Buffer.from(padded, "base64").toString("utf8")
    ) as {
      sub?: string;
      role?: string;
      identifier?: string;
      exp?: number;
      iss?: string;
    };
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    if (payload.iss !== "brightway-portal" || !payload.role) {
      return null;
    }
    const role = String(payload.role).toUpperCase() as Role;
    const identifier = payload.identifier || payload.sub || "ADMIN";
    return {
      user_id: payload.sub || identifier,
      role,
      role_label:
        role === "SUPER_ADMIN"
          ? "SUPER ADMIN"
          : role === "ADMIN"
          ? "FEE ADMIN"
          : "STUDENT",
      admin_id: role === "STUDENT" ? null : identifier,
      student_id: role === "STUDENT" ? (payload.sub || null) : null,
      student_code: role === "STUDENT" ? identifier : null,
      teacher_id: null,
      display_name:
        role === "SUPER_ADMIN"
          ? "Super Admin"
          : role === "ADMIN"
          ? "Fee Admin"
          : identifier,
      email: null,
      contact_number: null,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  let token = await getValidAccessToken();
  const cachedUser = await getServerUser();

  if (!token) {
    if (cachedUser) {
      await clearAuthCookies();
    }
    return NextResponse.json({
      success: true,
      data: { user: null },
    });
  }

  const fallbackUser = cachedUser || decodeUserFromJwt(token);

  try {
    let meRes = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (meRes.status === 401) {
      const refreshed = await refreshAccessToken(token);
      if (refreshed) {
        token = refreshed;
        meRes = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
      }
    }

    if (meRes.status === 401 || meRes.status === 403) {
      await clearAuthCookies();
      return NextResponse.json({
        success: true,
        data: { user: null },
      });
    }

    if (!meRes.ok) {
      return NextResponse.json({
        success: true,
        data: { user: fallbackUser },
      });
    }

    const meJson = await meRes.json();
    return NextResponse.json({
      success: true,
      data: { user: meJson.data || fallbackUser },
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: { user: fallbackUser },
    });
  }
}
