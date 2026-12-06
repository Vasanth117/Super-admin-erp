import { NextResponse } from "next/server";

import { serverApiBaseUrl } from "@/lib/env";

type Body = { email?: string };

export async function POST(request: Request) {
  const body = (await request.json()) as Body;
  const email = (body.email ?? "").trim();

  if (!email) {
    return NextResponse.json({ message: "Work email is required." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${serverApiBaseUrl()}/auth/password-reset/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch {
    return NextResponse.json(
      {
        message: "Cannot reach the authentication API.",
        code: "API_UNAVAILABLE",
      },
      { status: 503 },
    );
  }

  if (upstream.status === 404) {
    return NextResponse.json(
      {
        message:
          "Password reset is not available on the API yet. Contact your platform identity administrator.",
        code: "NOT_IMPLEMENTED",
      },
      { status: 501 },
    );
  }

  const raw = await upstream.text();
  if (!raw.trim()) {
    if (upstream.ok) {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json(
      { message: "Password reset request failed.", code: "UPSTREAM_ERROR" },
      { status: upstream.status },
    );
  }

  try {
    const json = JSON.parse(raw) as { error?: { message?: string; code?: string } };
    if (!upstream.ok) {
      return NextResponse.json(
        {
          message: json.error?.message ?? "Password reset request failed.",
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