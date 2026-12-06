"use client";

import { Clock, Lock, ShieldOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";
import {
  clearLoginAttempts,
  SA_CLIENT_LOGIN_LOCKOUT_ENABLED,
  SA_LOGIN_LOCKOUT_MINUTES,
} from "@/features/super-admin/components/auth/login-attempt-tracker";

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function SuperAdminSessionExpiredScreen() {
  return (
    <SuperAdminAuthShell showEnvironmentBadge={false}>
      <StateCard
        icon={<Clock className="size-7 text-[#2563eb]" />}
        title="Your session has expired"
        description="For security, Super Admin sessions end after 30 minutes of inactivity. Unsaved changes were not stored."
        primaryHref="/login"
        primaryLabel="Sign in again"
      />
    </SuperAdminAuthShell>
  );
}

export function SuperAdminAccountLockedScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const untilParam = searchParams.get("until");
  const [secondsLeft, setSecondsLeft] = useState(
    SA_LOGIN_LOCKOUT_MINUTES * 60,
  );

  useEffect(() => {
    if (!SA_CLIENT_LOGIN_LOCKOUT_ENABLED) {
      clearLoginAttempts();
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    const until = untilParam
      ? Date.parse(untilParam)
      : Date.now() + SA_LOGIN_LOCKOUT_MINUTES * 60 * 1000;
    const tick = () => {
      setSecondsLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [untilParam]);

  return (
    <SuperAdminAuthShell showEnvironmentBadge={false}>
      <StateCard
        icon={<Lock className="size-7 text-[#dc2626]" />}
        iconWrapClassName="bg-[#fef2f2] text-[#dc2626]"
        title="Account temporarily locked"
        description={`Too many failed sign-in attempts. Try again in ${formatCountdown(secondsLeft)}, or contact a Platform Owner to unlock your account.`}
        secondaryHref="mailto:platform-owner@collegeerp.io"
        secondaryLabel="Contact Platform Owner"
        secondaryAsButton
        primaryHref="/login"
        primaryLabel="Back to sign in"
      />
    </SuperAdminAuthShell>
  );
}

export function SuperAdminAccessDeniedScreen() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role") ?? "Support Agent";
  const resource = searchParams.get("resource") ?? "Billing & Invoices";

  return (
    <SuperAdminAuthShell showEnvironmentBadge={false}>
      <StateCard
        icon={<ShieldOff className="size-7 text-[#dc2626]" />}
        iconWrapClassName="bg-[#fef2f2] text-[#dc2626]"
        title="You do not have access to this page"
        description={`Your role '${role}' cannot open ${resource}. Ask a Platform Owner to update your permissions.`}
        secondaryHref="/login/access-denied?request=1"
        secondaryLabel="Request access"
        secondaryAsButton
        primaryHref="/dashboard"
        primaryLabel="Go to dashboard"
      />
    </SuperAdminAuthShell>
  );
}

function StateCard({
  icon,
  iconWrapClassName = "bg-[#eff6ff] text-[#2563eb]",
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  secondaryAsButton,
}: {
  icon: React.ReactNode;
  iconWrapClassName?: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  secondaryAsButton?: boolean;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#bfdbfe] bg-[#f8fafc] px-6 py-10 text-center">
      <div
        className={`mx-auto flex size-14 items-center justify-center rounded-full ${iconWrapClassName}`}
      >
        {icon}
      </div>
      <h2 className="mt-5 text-xl font-semibold text-[#0f172a]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#64748b]">{description}</p>
      <div className="mt-6 flex flex-col gap-3">
        {secondaryHref && secondaryLabel ? (
          secondaryAsButton ? (
            <Link
              href={secondaryHref}
              className="inline-flex h-[38px] w-full items-center justify-center rounded-lg border border-[#cbd5e1] bg-white text-sm font-medium text-[#0f172a] hover:bg-[#f8fafc]"
            >
              {secondaryLabel}
            </Link>
          ) : (
            <Link href={secondaryHref} className="text-sm font-medium text-[#2563eb]">
              {secondaryLabel}
            </Link>
          )
        ) : null}
        <Link
          href={primaryHref}
          className="inline-flex h-[38px] w-full items-center justify-center rounded-lg bg-[#2563eb] text-sm font-medium text-white hover:bg-[#1d4ed8]"
        >
          {primaryLabel}
        </Link>
      </div>
    </div>
  );
}