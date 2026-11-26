import { NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/auth/server-session";
import { getBackendBaseUrl } from "@/lib/api/backend-url";
import type { GoogleLoginRequest, MeOut, TokenOut } from "@/types/api";

const API_BASE_URL = getBackendBaseUrl();

export async function POST(request: Request) {
  try {
    const body: GoogleLoginRequest = await request.json();

    const googleRes = await fetch(`${API_BASE_URL}/api/v1/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const googleJson = await googleRes.json();
    if (!googleRes.ok || !googleJson.success) {
      return NextResponse.json(googleJson, {
        status: googleRes.status || 403,
      });
    }

    const tokens: TokenOut = googleJson.data;

    const meRes = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const meJson = await meRes.json();

    if (!meRes.ok || !meJson.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "AUTH_PROFILE_FAILED",
            message: "Failed to retrieve Super Admin profile.",
          },
        },
        { status: 500 }
      );
    }

    const user: MeOut = meJson.data;
    await setAuthCookies(tokens, user);

    return NextResponse.json({
      success: true,
      data: { user },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVER_ERROR",
          message: "Unable to process Google Super Admin sign in request.",
        },
      },
      { status: 500 }
    );
  }
}
