"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { fetchCurrentUser, loginWithBff } from "@/features/auth/api";
import { isAuthApiError } from "@/features/auth/auth-api-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  authFieldClassName,
  authIconToggleClassName,
} from "@/features/super-admin/components/auth/auth-form-styles";
import {
  SuperAdminAuthOutlineButton,
  SuperAdminAuthPrimaryButton,
} from "@/features/super-admin/components/auth/super-admin-auth-button";
import { cn } from "@/lib/utils";
import { homePathForRole, isPlatformRole } from "@/lib/auth/role-home";
import { setAccessToken } from "@/lib/auth/token-store";
import { userFacingErrorMessage } from "@/lib/errors/user-message";
import { SuperAdminAuthAlert } from "@/features/super-admin/components/auth/super-admin-auth-alert";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";
import {
  clearLoginAttempts,
  getLoginLockout,
  recordFailedLoginAttempt,
  SA_CLIENT_LOGIN_LOCKOUT_ENABLED,
  SA_LOGIN_LOCKOUT_MINUTES,
} from "@/features/super-admin/components/auth/login-attempt-tracker";

const loginSchema = z.object({
  email: z.string().email("Enter a valid work email"),
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

export function SuperAdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/dashboard";
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  useEffect(() => {
    if (searchParams.get("reset") === "success") {
      setResetSuccess(true);
    }
    if (searchParams.get("reason") === "session-expired") {
      router.replace("/login/session-expired");
    }
  }, [router, searchParams]);

  useEffect(() => {
    clearLoginAttempts();
    const lockout = getLoginLockout();
    if (lockout.locked && lockout.lockedUntil) {
      router.replace(
        `/login/locked?until=${encodeURIComponent(lockout.lockedUntil.toISOString())}`,
      );
    }
  }, [router]);

  async function onSubmit(values: LoginValues) {
    const lockout = getLoginLockout();
    if (lockout.locked && lockout.lockedUntil) {
      router.replace(
        `/login/locked?until=${encodeURIComponent(lockout.lockedUntil.toISOString())}`,
      );
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setPasswordError(null);

    try {
      const { access_token } = await loginWithBff({
        email: values.email.trim(),
        password: values.password,
      });
      clearLoginAttempts();
      setAccessToken(access_token);
      const me = await fetchCurrentUser();

      if (!isPlatformRole(me.role)) {
        setFormError("This account is not authorized for the Super Admin console.");
        return;
      }

      toast.success(`Welcome, ${me.full_name}`);
      const home = homePathForRole(me.role);
      router.replace(home.startsWith("/login") ? "/dashboard" : nextPath || home);
      router.refresh();
    } catch (error) {
      if (isAuthApiError(error)) {
        if (error.code === "ACCOUNT_SUSPENDED") {
          setFormError(
            "This platform operator account is suspended. Contact a Platform Owner.",
          );
          return;
        }
        if (error.status === 401 || error.code === "INVALID_CREDENTIALS") {
          const { remaining, lockedUntil } = recordFailedLoginAttempt();
          if (lockedUntil) {
            router.replace(
              `/login/locked?until=${encodeURIComponent(lockedUntil.toISOString())}`,
            );
            return;
          }
          setFormError(
            SA_CLIENT_LOGIN_LOCKOUT_ENABLED
              ? `Email or password is incorrect. You have ${remaining} attempt${remaining === 1 ? "" : "s"} left before the account is locked for ${SA_LOGIN_LOCKOUT_MINUTES} minutes.`
              : "Email or password is incorrect.",
          );
          setPasswordError("Password is incorrect.");
          return;
        }
      }
      toast.error(
        userFacingErrorMessage(error, "Could not sign in. Check your credentials."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const emailRegister = register("email");
  const passwordRegister = register("password", {
    onChange: () => {
      setPasswordError(null);
    },
  });

  return (
    <SuperAdminAuthShell>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">Sign in</h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Use your platform administrator account.
          </p>
        </div>

        {resetSuccess ? (
          <SuperAdminAuthAlert variant="info">
            Your password was updated. Sign in with your new password.
          </SuperAdminAuthAlert>
        ) : null}

        {formError ? <SuperAdminAuthAlert>{formError}</SuperAdminAuthAlert> : null}

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-[13px] text-[#334155]">
              Work email <span className="text-[#dc2626]">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="name@collegeerp.io"
              className={authFieldClassName}
              {...emailRegister}
            />
            {errors.email ? (
              <p className="text-xs text-[#dc2626]">{errors.email.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-[13px] text-[#334155]">
              Password <span className="text-[#dc2626]">*</span>
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className={cn(authFieldClassName, "pr-10")}
                aria-invalid={Boolean(passwordError)}
                {...passwordRegister}
              />
              <button
                type="button"
                suppressHydrationWarning
                className={authIconToggleClassName}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {passwordError ? (
              <p className="text-xs text-[#dc2626]">{passwordError}</p>
            ) : errors.password ? (
              <p className="text-xs text-[#dc2626]">{errors.password.message}</p>
            ) : null}
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 py-2 text-[13px] text-[#0f172a]">
            <input
              type="checkbox"
              suppressHydrationWarning
              className="size-4 rounded border-[#2563eb] accent-[#2563eb]"
              {...register("remember")}
            />
            Keep me signed in on this device
          </label>
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <SuperAdminAuthPrimaryButton type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </SuperAdminAuthPrimaryButton>

          <Link
            href="/login/forgot-password"
            className="text-[13px] font-medium text-[#2563eb] hover:text-[#1d4ed8]"
          >
            Forgot password?
          </Link>
        </div>

        <div className="h-px bg-[#e2e8f0]" />

        <SuperAdminAuthOutlineButton
          type="button"
          onClick={() => toast.message("SSO is not configured in this environment.")}
        >
          Sign in with SSO (Okta)
        </SuperAdminAuthOutlineButton>

        <p className="text-xs leading-5 text-[#64748b]">
          Sessions expire after 30 minutes of inactivity. MFA is required for all Super Admin
          accounts when enabled on your operator profile.
        </p>
      </form>
    </SuperAdminAuthShell>
  );
}