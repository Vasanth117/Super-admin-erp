"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { SuperAdminAuthPrimaryButton } from "@/features/super-admin/components/auth/super-admin-auth-button";
import { Input } from "@/components/ui/input";
import { SuperAdminAuthAlert } from "@/features/super-admin/components/auth/super-admin-auth-alert";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";

const OTP_LENGTH = 6;

export function SuperAdminMfaForm() {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [trustDevice, setTrustDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  function updateDigit(index: number, value: string) {
    const char = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    if (char && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function onKeyDown(index: number, key: string) {
    if (key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const code = digits.join("");
    if (code.length !== OTP_LENGTH) {
      setError("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setSubmitting(true);
    setError(
      "MFA verification is not connected to the login API yet. Platform operators should complete MFA when POST /auth/mfa/verify is available.",
    );
    setSubmitting(false);
    void trustDevice;
  }

  return (
    <SuperAdminAuthShell>
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">
            Two-factor verification
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Enter the 6-digit code from your authenticator app.
          </p>
        </div>

        {error ? <SuperAdminAuthAlert variant="info">{error}</SuperAdminAuthAlert> : null}

        <div className="flex justify-between gap-2">
          {digits.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              onChange={(event) => updateDigit(index, event.target.value)}
              onKeyDown={(event) => onKeyDown(index, event.key)}
              className="h-12 w-12 border-[#cbd5e1] px-0 text-center text-lg font-semibold"
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#0f172a]">
          <input
            type="checkbox"
            suppressHydrationWarning
            className="size-4 rounded border-[#cbd5e1] accent-[#2563eb]"
            checked={trustDevice}
            onChange={(event) => setTrustDevice(event.target.checked)}
          />
          Trust this device for 7 days
        </label>

        <SuperAdminAuthPrimaryButton type="submit" disabled={submitting}>
          {submitting ? "Verifying…" : "Verify"}
        </SuperAdminAuthPrimaryButton>

        <Link href="/login" className="block text-[13px] font-medium text-[#2563eb]">
          Lost your device? Use a recovery code
        </Link>
      </form>
    </SuperAdminAuthShell>
  );
}