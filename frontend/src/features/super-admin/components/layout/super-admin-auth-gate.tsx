"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { getAccessToken } from "@/lib/auth/token-store";

export function SuperAdminAuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    setHasToken(Boolean(getAccessToken()));
    setReady(true);
  }, []);

  if (!ready) {
    return null;
  }

  if (!hasToken) {
    const returnUrl = encodeURIComponent(pathname ?? "/dashboard");
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-[#e8ecf2] bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-[#111827]">Sign in to Super Admin</h2>
        <p className="mt-2 text-sm text-[#6b7280]">
          Platform console routes require an active platform operator session.
        </p>
        <Link
          href={`/login?next=${returnUrl}`}
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-5 text-sm font-medium text-white hover:bg-[#1d4ed8]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return children;
}