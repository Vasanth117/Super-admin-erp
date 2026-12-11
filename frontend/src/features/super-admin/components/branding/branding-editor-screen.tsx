"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Upload } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  fetchTenantBrandingPage,
  publishTenantBranding,
  resetTenantBranding,
  uploadTenantBrandingAsset,
} from "@/features/super-admin/api/branding-page";
import { BrandingLoginPreview } from "@/features/super-admin/components/branding/branding-login-preview";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { platformBrandingTenantKey } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { LoginBackgroundOption } from "@/features/super-admin/types/platform-branding-page";
import { cn } from "@/lib/utils";

function normalizeHex(value: string): string {
  const v = value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return v;
  if (/^[0-9A-Fa-f]{6}$/.test(v)) return `#${v}`;
  return value;
}

type Props = {
  tenantId: string;
};

export function BrandingEditorScreen({ tenantId }: Props) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: platformBrandingTenantKey(tenantId),
    queryFn: () => fetchTenantBrandingPage(tenantId),
  });

  const [form, setForm] = useState({
    display_name: "",
    primary_color: "#1E40AF",
    accent_color: "#64748B",
    login_background: "brand_panel" as LoginBackgroundOption,
    email_footer: "",
  });
  const [feedback, setFeedback] = useState({ open: false, title: "", message: "" });

  useEffect(() => {
    if (!data) return;
    setForm({
      display_name: data.display_name,
      primary_color: data.primary_color,
      accent_color: data.accent_color,
      login_background: data.login_background,
      email_footer: data.email_footer,
    });
  }, [data]);

  const initials = useMemo(() => {
    const parts = form.display_name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return form.display_name.slice(0, 2).toUpperCase() || "CE";
  }, [form.display_name]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: platformBrandingTenantKey(tenantId) });
  };

  const publishMutation = useMutation({
    mutationFn: () => publishTenantBranding(tenantId, form),
    onSuccess: (result) => {
      invalidate();
      setFeedback({ open: true, title: "Published", message: result.message });
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => resetTenantBranding(tenantId),
    onSuccess: async (result) => {
      invalidate();
      setFeedback({ open: true, title: "Reset", message: result.message });
    },
  });

  const logoMutation = useMutation({
    mutationFn: (file: File) => uploadTenantBrandingAsset(tenantId, "logo", file),
    onSuccess: () => invalidate(),
  });

  const faviconMutation = useMutation({
    mutationFn: (file: File) => uploadTenantBrandingAsset(tenantId, "favicon", file),
    onSuccess: () => invalidate(),
  });

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full rounded-xl" />;
  if (!data) return null;

  return (
    <div className={cn("rounded-xl border bg-white", saShell.cardBorder)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] px-8 py-6">
        <div>
          <p className="text-sm text-[#64748b]">
            <Link href="/branding" className="hover:text-[#2563eb]">
              Custom domains
            </Link>
            <span className="mx-2">/</span>
            Branding
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0f172a]">{data.page_title}</h1>
        </div>
        <div className="flex gap-2">
          {data.can_reset ? (
            <button
              type="button"
              className="rounded-lg border border-[#e2e8f0] px-4 py-2 text-sm font-medium text-[#334155]"
              disabled={resetMutation.isPending}
              onClick={() => resetMutation.mutate()}
            >
              Reset to default
            </button>
          ) : null}
          {data.can_publish ? (
            <button
              type="button"
              className="rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              disabled={publishMutation.isPending}
              onClick={() => publishMutation.mutate()}
            >
              Publish branding
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 px-8 py-6 lg:grid-cols-[425px_1fr]">
        <div className="rounded-xl border border-[#e2e8f0] p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">Brand identity</h2>
          <div className="mt-5 space-y-5">
            <label className="block text-sm font-medium text-[#334155]">
              Display name<span className="text-[#dc2626]">*</span>
              <input
                className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm"
                value={form.display_name}
                onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
              />
            </label>

            <div>
              <span className="text-sm font-medium text-[#334155]">Logo</span>
              {data.logo.file_name ? (
                <div className="mt-1.5 flex items-center gap-3 rounded-lg border border-[#e2e8f0] px-3 py-3">
                  <FileText className="size-5 text-[#64748b]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#0f172a]">{data.logo.file_name}</p>
                    <p className="text-xs text-[#64748b]">{data.logo.file_size_display}</p>
                  </div>
                </div>
              ) : null}
              <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] py-3 text-sm text-[#64748b]">
                <Upload className="size-4" />
                Upload logo (SVG or PNG)
                <input
                  type="file"
                  className="hidden"
                  accept=".svg,.png,.webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) logoMutation.mutate(file);
                  }}
                />
              </label>
            </div>

            <div>
              <span className="text-sm font-medium text-[#334155]">Favicon</span>
              <label className="mt-1.5 flex cursor-pointer flex-col items-center rounded-lg border border-dashed border-[#cbd5e1] px-4 py-8 text-center text-sm text-[#64748b]">
                <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-[#f1f5f9]">
                  <Upload className="size-[18px] text-[#64748b]" />
                </span>
                <span>
                  <span className="font-medium text-[#2563eb]">Click to upload</span> or drag and drop
                </span>
                <span className="mt-1 text-xs">Upload 32×32 PNG</span>
                <input
                  type="file"
                  className="hidden"
                  accept=".png,.ico"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) faviconMutation.mutate(file);
                  }}
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-[#334155]">
              Primary colour
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#cbd5e1] px-3 py-2">
                <input
                  type="color"
                  className="size-6 cursor-pointer border-0 bg-transparent p-0"
                  value={form.primary_color}
                  onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value }))}
                />
                <input
                  className="flex-1 font-mono text-sm uppercase"
                  value={form.primary_color}
                  onChange={(e) => setForm((f) => ({ ...f, primary_color: normalizeHex(e.target.value) }))}
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-[#334155]">
              Accent colour
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#cbd5e1] px-3 py-2">
                <input
                  type="color"
                  className="size-6 cursor-pointer border-0 bg-transparent p-0"
                  value={form.accent_color}
                  onChange={(e) => setForm((f) => ({ ...f, accent_color: e.target.value }))}
                />
                <input
                  className="flex-1 font-mono text-sm uppercase"
                  value={form.accent_color}
                  onChange={(e) => setForm((f) => ({ ...f, accent_color: normalizeHex(e.target.value) }))}
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-[#334155]">
              Login background
              <select
                className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm"
                value={form.login_background}
                onChange={(e) =>
                  setForm((f) => ({ ...f, login_background: e.target.value as LoginBackgroundOption }))
                }
              >
                <option value="brand_panel">Brand panel</option>
                <option value="gradient">Gradient</option>
                <option value="photo">Photo</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-[#334155]">
              Email footer
              <textarea
                className="mt-1.5 min-h-[96px] w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm"
                value={form.email_footer}
                onChange={(e) => setForm((f) => ({ ...f, email_footer: e.target.value }))}
              />
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">Live preview</h2>
          <p className="text-xs text-[#64748b]">Login page · desktop and mobile</p>
          <BrandingLoginPreview
            displayName={form.display_name}
            initials={initials}
            primaryColor={form.primary_color}
            accentColor={form.accent_color}
            previewDomain={data.preview_domain}
            tagline={data.login_tagline}
          />
          {data.has_unpublished_changes ? (
            <p className="mt-4 text-xs text-[#d97706]">Unpublished draft changes on server.</p>
          ) : null}
        </div>
      </div>

      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone="success"
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
    </div>
  );
}