"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, GraduationCap, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { fetchCurrentUser, loginWithBff } from "@/features/auth/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { homePathForRole, isPlatformRole } from "@/lib/auth/role-home";
import { setAccessToken } from "@/lib/auth/token-store";
import { userFacingErrorMessage } from "@/lib/errors/user-message";
import { saColors } from "@/features/super-admin/styles/tokens";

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

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  async function onSubmit(values: LoginValues) {
    setSubmitting(true);
    try {
      const { access_token } = await loginWithBff({
        email: values.email.trim(),
        password: values.password,
      });
      setAccessToken(access_token);
      const me = await fetchCurrentUser();
      if (!isPlatformRole(me.role)) {
        toast.error("This account is not authorized for the Super Admin console.");
        return;
      }
      toast.success(`Welcome, ${me.full_name}`);
      const home = homePathForRole(me.role);
      router.replace(home.startsWith("/login") ? "/dashboard" : nextPath || home);
      router.refresh();
    } catch (error) {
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

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <div
        className="hidden flex-col justify-between p-14 text-white lg:flex lg:w-[620px]"
        style={{ backgroundColor: saColors.brandBlue }}
      >
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#1d4ed8]">
            <GraduationCap className="size-6" strokeWidth={2} />
          </div>
          <div>
            <p className="text-lg font-bold">College ERP Platform</p>
            <p className="text-[13px] text-[#bfdbfe]">Super Admin Console</p>
          </div>
        </div>
        <div className="max-w-[500px] space-y-4">
          <h1 className="text-[34px] font-semibold leading-[42px]">
            Operate every institution on the platform from one secure console.
          </h1>
          <p className="text-base leading-6 text-[#dbeafe]">
            Tenants, subscriptions, billing, monitoring and support — with every privileged action
            audited.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#bfdbfe]">
          <ShieldCheck className="size-4" aria-hidden />
          Restricted system. Access is logged and monitored.
        </div>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center bg-white px-6 py-12">
        <span className="absolute right-8 top-8 rounded-full bg-[#f0fdf4] px-2.5 py-1 text-[11px] font-semibold text-[#16a34a]">
          PRODUCTION
        </span>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-[420px] space-y-5"
          noValidate
        >
          <div>
            <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">Sign in</h2>
            <p className="mt-2 text-sm text-[#64748b]">
              Use your platform administrator account.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-[13px] text-[#334155]">
                Work email <span className="text-[#dc2626]">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                className="h-10 border-[#cbd5e1] text-sm"
                {...register("email")}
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
                  className="h-10 border-[#cbd5e1] pr-10 text-sm"
                  {...register("password")}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b]"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="text-xs text-[#dc2626]">{errors.password.message}</p>
              ) : null}
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 py-2 text-[13px] text-[#0f172a]">
              <input
                type="checkbox"
                className="size-4 rounded border-[#2563eb] accent-[#2563eb]"
                {...register("remember")}
              />
              Keep me signed in on this device
            </label>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="h-[38px] bg-[#2563eb] px-4 text-sm font-medium hover:bg-[#1d4ed8]"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </Button>

          <Link href="/login/forgot-password" className="block text-[13px] font-medium text-[#2563eb]">
            Forgot password?
          </Link>

          <div className="h-px bg-[#e2e8f0]" />

          <Button
            type="button"
            variant="outline"
            className="h-[38px] w-full border-[#cbd5e1] text-sm font-medium text-[#0f172a]"
            onClick={() => toast.message("SSO is not configured in this environment.")}
          >
            Sign in with SSO (Okta)
          </Button>

          <p className="text-xs leading-5 text-[#64748b]">
            Sessions expire after 30 minutes of inactivity. MFA is required for all Super Admin
            accounts when enabled on your operator profile.
          </p>
        </form>
      </div>
    </div>
  );
}