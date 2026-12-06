"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { requestPasswordReset } from "@/features/auth/password-reset-api";
import { isAuthApiError } from "@/features/auth/auth-api-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authFieldClassName } from "@/features/super-admin/components/auth/auth-form-styles";
import { SuperAdminAuthPrimaryButton } from "@/features/super-admin/components/auth/super-admin-auth-button";
import { SuperAdminAuthAlert } from "@/features/super-admin/components/auth/super-admin-auth-alert";
import { SuperAdminAuthShell } from "@/features/super-admin/components/auth/super-admin-auth-shell";

const schema = z.object({
  email: z.string().email("Enter a valid work email"),
});

type FormValues = z.infer<typeof schema>;

export function SuperAdminForgotPasswordForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    setFormError(null);
    try {
      await requestPasswordReset(values.email.trim());
      router.push(
        `/login/forgot-password/sent?email=${encodeURIComponent(values.email.trim())}`,
      );
    } catch (error) {
      if (isAuthApiError(error) && error.code === "NOT_IMPLEMENTED") {
        setFormError(
          "Self-service password reset is not connected to the API yet. Contact your platform identity administrator or Platform Owner.",
        );
        return;
      }
      setFormError(
        error instanceof Error
          ? error.message
          : "Could not request a reset link. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SuperAdminAuthShell>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <h2 className="text-[28px] font-semibold leading-[34px] text-[#0f172a]">
            Reset your password
          </h2>
          <p className="mt-2 text-sm text-[#64748b]">
            Enter your work email and we will send a reset link valid for 15 minutes.
          </p>
        </div>

        {formError ? <SuperAdminAuthAlert>{formError}</SuperAdminAuthAlert> : null}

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
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-[#dc2626]">{errors.email.message}</p>
          ) : null}
        </div>

        <SuperAdminAuthPrimaryButton type="submit" disabled={submitting}>
          {submitting ? "Sending…" : "Send reset link"}
        </SuperAdminAuthPrimaryButton>

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2563eb]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Link>
      </form>
    </SuperAdminAuthShell>
  );
}