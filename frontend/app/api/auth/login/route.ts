import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/auth/server-session";
import { getBackendBaseUrl } from "@/lib/api/backend-url";
import type { LoginRequest, MeOut, TokenOut } from "@/types/api";

const API_BASE_URL = getBackendBaseUrl();

export async function POST(request: Request) {
  try {
    const body: LoginRequest = await request.json();

    const loginRes = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const contentType = loginRes.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "BACKEND_UNAVAILABLE",
            message:
              loginRes.status >= 500
                ? "Server is starting up. Please wait 5 seconds and click Sign In again."
                : "Unexpected response from authentication server. Please retry.",
          },
        },
        { status: loginRes.status >= 500 ? 503 : 502 },
      );
    }

    const loginJson = await loginRes.json();
    if (!loginRes.ok || !loginJson.success) {
      return NextResponse.json(
        loginJson,
        { status: loginRes.status || 400 },
      );
    }

    const tokens: TokenOut = loginJson.data;

    let user: MeOut | null | undefined = tokens.user;

    if (!user) {
      // Fallback: get the user profile using the access token
      try {
        const meRes = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
          cache: "no-store",
        });
        const meJson = await meRes.json();
        if (meRes.ok && meJson?.success && meJson?.data) {
          user = meJson.data as MeOut;
        }
      } catch {
        // Ignore transient fallback failure if we can decode from token
      }
    }

    if (!user) {
      return NextResponse.json(
        { success: false, error: { code: "AUTH_PROFILE_FAILED", message: "Failed to retrieve user profile." } },
        { status: 500 },
      );
    }

    await setAuthCookies(tokens, user);

    return NextResponse.json({
      success: true,
      data: { user },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: { code: "SERVER_ERROR", message: "Unable to process sign in request." },
      },
      { status: 500 },
    );
  }
}
