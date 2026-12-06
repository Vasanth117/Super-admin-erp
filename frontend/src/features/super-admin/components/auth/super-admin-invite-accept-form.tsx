"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { authFieldClassName, authIconToggleClassName } from "@/features/super-admin/components/auth/auth-form-styles";
import { SuperAdminAuthPrimaryButton } from "@/features/super-admin/components/auth/super-admin-auth-button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SuperAdminAuthAlert } from "@/features/super-admin/components/auth/super-admin-auth-alert";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";

const schema = z.object({
  full_name: z.string().min(2, "Enter your full name"),
  password: z.string().min(12, "Use at least 12 characters"),
  policy: z.boolean().refine((value) => value, {
    message: "You must accept the policy",
  }),
});

type FormValues = z.infer<typeof schema>;

export function SuperAdminInviteAcceptForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "neha.kulkarni@collegeerp.io";
  const inviter = searchParams.get("inviter") ?? "Priya Nair";
  const role = searchParams.get("role") ?? "Billing Admin";
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { full_name: "", password: "", policy: true },
  });

  async function onSubmit() {
    setSubmitting(true);
    setFormError(
      "Platform invitation acceptance is not exposed on the public API yet. Ask a Platform Owner to provision your account or complete setup in Platform Users.",
    );
    setSubmitting(false);
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <SuperAdminAuthShell>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">
            Join the Super Admin console
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            {inviter} invited you as {role}. Set up your account to continue.
          </p>
        </div>

        {formError ? <SuperAdminAuthAlert variant="info">{formError}</SuperAdminAuthAlert> : null}

        <div className="space-y-1.5">
          <Label htmlFor="full_name" className="text-[13px] text-[#334155]">
            Full name <span className="text-[#dc2626]">*</span>
          </Label>
          <Input
            id="full_name"
            className={authFieldClassName}
            placeholder="Neha Kulkarni"
            {...register("full_name")}
          />
          {errors.full_name ? (
            <p className="text-xs text-[#dc2626]">{errors.full_name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="work_email" className="text-[13px] text-[#334155]">
            Work email
          </Label>
          <Input
            id="work_email"
            type="email"
            readOnly
            value={email}
            className={cn(authFieldClassName, "bg-[#f8fafc] text-[#64748b]")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-[13px] text-[#334155]">
            Password <span className="text-[#dc2626]">*</span>
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className={cn(authFieldClassName, "pr-10")}
              {...register("password")}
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
          {errors.password ? (
            <p className="text-xs text-[#dc2626]">{errors.password.message}</p>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 py-2 text-[13px] text-[#0f172a]">
          <input
            type="checkbox"
            suppressHydrationWarning
            className="mt-0.5 size-4 rounded border-[#2563eb] accent-[#2563eb]"
            {...register("policy")}
          />
          I agree to the platform acceptable use policy
        </label>
        {errors.policy ? (
          <p className="text-xs text-[#dc2626]">{errors.policy.message}</p>
        ) : null}

        <SuperAdminAuthPrimaryButton type="submit" disabled={submitting}>
          {submitting ? "Continuing…" : "Accept & continue to MFA setup"}
        </SuperAdminAuthPrimaryButton>

        <Link href="/login" className="block text-center text-[13px] font-medium text-[#2563eb]">
          Back to sign in
        </Link>
      </form>
    </SuperAdminAuthShell>
  );
}