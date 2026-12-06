import { NextResponse } from "next/server";

import { serverApiBaseUrl } from "@/lib/env";

type Body = { token?: string; password?: string };

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const token = (body.token ?? "").trim();
  const password = body.password ?? "";

  if (!token || !password) {
    return NextResponse.json(
      { message: "Token and new password are required." },
      { status: 400 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${serverApiBaseUrl()}/auth/password-reset/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
  } catch {
    return NextResponse.json(
      { message: "Cannot reach the authentication API.", code: "API_UNAVAILABLE" },
      { status: 503 },
    );
  }

  if (upstream.status === 404) {
    return NextResponse.json(
      {
        message: "Password reset completion is not available on the API yet.",
        code: "NOT_IMPLEMENTED",
      },
      { status: 501 },
    );
  }

  const raw = await upstream.text();
  if (!raw.trim()) {
    return NextResponse.json(
      upstream.ok
        ? { ok: true }
        : { message: "Password update failed.", code: "UPSTREAM_ERROR" },
      { status: upstream.status },
    );
  }

  try {
    const json = JSON.parse(raw) as { error?: { message?: string; code?: string } };
    if (!upstream.ok) {
      return NextResponse.json(
        {
          message: json.error?.message ?? "Password update failed.",
          code: json.error?.code,
        },
        { status: upstream.status },
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { message: "Invalid response from authentication service." },
      { status: 502 },
    );
  }
}