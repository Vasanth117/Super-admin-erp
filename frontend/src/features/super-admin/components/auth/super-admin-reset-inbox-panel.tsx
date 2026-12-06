"use client";

import { Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  SuperAdminAuthOutlineButton,
  SuperAdminAuthPrimaryButton,
} from "@/features/super-admin/components/auth/super-admin-auth-button";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";

const RESEND_SECONDS = 60;

export function SuperAdminResetInboxPanel() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "your work email";
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <SuperAdminAuthShell>
      <div className="space-y-6 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#eff6ff] text-[#2563eb]">
          <Mail className="size-7" strokeWidth={2} aria-hidden />
        </div>
        <div className="space-y-2 text-left">
          <h2 className="text-center text-[28px] font-semibold leading-[34px] text-[#0f172a]">
            Check your inbox
          </h2>
          <p className="text-center text-sm leading-6 text-[#64748b]">
            If <span className="font-medium text-[#334155]">{email}</span> matches an
            administrator account, a reset link is on its way. The link expires in 15 minutes.
          </p>
        </div>
        <SuperAdminAuthOutlineButton
          type="button"
          disabled={secondsLeft > 0}
          onClick={() => setSecondsLeft(RESEND_SECONDS)}
        >
          {secondsLeft > 0 ? `Resend in ${minutes}:${seconds}` : "Resend reset link"}
        </SuperAdminAuthOutlineButton>
        <SuperAdminAuthPrimaryButton type="button" onClick={() => window.location.assign("/login")}>
          Back to sign in
        </SuperAdminAuthPrimaryButton>
      </div>
    </SuperAdminAuthShell>
  );
}