"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { acceptPasswordReset } from "@/features/auth/password-reset-api";
import { isAuthApiError } from "@/features/auth/auth-api-error";
import { authFieldClassName, authIconToggleClassName } from "@/features/super-admin/components/auth/auth-form-styles";
import { SuperAdminAuthPrimaryButton } from "@/features/super-admin/components/auth/super-admin-auth-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SuperAdminAuthAlert } from "@/features/super-admin/components/auth/super-admin-auth-alert";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";
import { cn } from "@/lib/utils";
import {
  evaluatePasswordRules,
  passwordStrength,
  strengthBarClass,
  strengthLabel,
} from "@/features/super-admin/components/auth/password-strength";
import type { ComponentProps } from "react";

const schema = z
  .object({
    password: z.string().min(12, "Use at least 12 characters"),
    confirm: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirm, {
    message: "Passwords must match",
    path: ["confirm"],
  });

type FormValues = z.infer<typeof schema>;

export function SuperAdminNewPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const passwordValue = form.watch("password");
  const rules = useMemo(() => evaluatePasswordRules(passwordValue), [passwordValue]);
  const strength = passwordStrength(passwordValue);

  async function onSubmit(values: FormValues) {
    if (!token) {
      setFormError("Reset link is invalid or expired. Request a new link from sign in.");
      return;
    }

    const coreRules = rules.filter((rule) => rule.id !== "history");
    if (!coreRules.every((rule) => rule.met)) {
      setFormError("Choose a stronger password that meets all requirements.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await acceptPasswordReset({ token, password: values.password });
      router.push("/login?reset=success");
    } catch (error) {
      if (isAuthApiError(error) && error.code === "NOT_IMPLEMENTED") {
        setFormError(
          "Password reset completion is not connected to the API yet. Contact your platform identity administrator.",
        );
        return;
      }
      setFormError(
        error instanceof Error ? error.message : "Could not update your password.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SuperAdminAuthShell>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">
            Create a new password
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Choose a strong password you have not used before.
          </p>
        </div>

        {formError ? <SuperAdminAuthAlert>{formError}</SuperAdminAuthAlert> : null}

        <PasswordInput
          id="password"
          label="New password"
          visible={showPassword}
          onToggle={() => setShowPassword((v) => !v)}
          error={form.formState.errors.password?.message}
          {...form.register("password")}
        />

        <div className="space-y-2">
          <PasswordStrengthMeter strength={strength} />
          <ul className="space-y-1.5">
            {rules.map((rule) => (
              <li
                key={rule.id}
                className={`flex items-center gap-2 text-[12px] ${rule.met ? "text-[#16a34a]" : "text-[#64748b]"}`}
              >
                <Check className="size-3.5 shrink-0" aria-hidden />
                {rule.label}
              </li>
            ))}
          </ul>
        </div>

        <PasswordInput
          id="confirm"
          label="Confirm password"
          visible={showConfirm}
          onToggle={() => setShowConfirm((v) => !v)}
          error={form.formState.errors.confirm?.message}
          {...form.register("confirm")}
        />

        <SuperAdminAuthPrimaryButton type="submit" disabled={submitting}>
          {submitting ? "Updating…" : "Update password"}
        </SuperAdminAuthPrimaryButton>

        <Link href="/login" className="block text-center text-[13px] font-medium text-[#2563eb]">
          Back to sign in
        </Link>
      </form>
    </SuperAdminAuthShell>
  );
}

function PasswordStrengthMeter({
  strength,
}: {
  strength: ReturnType<typeof passwordStrength>;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-[12px] text-[#64748b]">
        Password strength ·{" "}
        <span
          className={
            strength === "strong"
              ? "font-medium text-[#16a34a]"
              : strength === "fair"
                ? "font-medium text-[#ca8a04]"
                : "font-medium text-[#dc2626]"
          }
        >
          {strengthLabel(strength)}
        </span>
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#e2e8f0]">
        <div className={`h-full rounded-full transition-all ${strengthBarClass(strength)}`} />
      </div>
    </div>
  );
}

function PasswordInput({
  id,
  label,
  visible,
  onToggle,
  error,
  ...inputProps
}: {
  id: string;
  label: string;
  visible: boolean;
  onToggle: () => void;
  error?: string;
} & ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] text-[#334155]">
        {label} <span className="text-[#dc2626]">*</span>
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          className={cn(authFieldClassName, "pr-10")}
          aria-invalid={Boolean(error)}
          {...inputProps}
        />
        <button
          type="button"
          suppressHydrationWarning
          className={authIconToggleClassName}
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error ? <p className="text-xs text-[#dc2626]">{error}</p> : null}
    </div>
  );
}