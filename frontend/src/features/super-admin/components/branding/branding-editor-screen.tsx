"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  fetchTenantBrandingPage,
  publishTenantBranding,
  resetTenantBranding,
  uploadTenantBrandingAsset,
} from "@/features/super-admin/api/branding-page";
import { BrandingLoginPreview } from "@/features/super-admin/components/branding/branding-login-preview";
import { BrandingUploadedFile } from "@/features/super-admin/components/branding/branding-uploaded-file";
import { useBrandingAssetObjectUrl } from "@/features/super-admin/components/branding/use-branding-asset-url";
import { BrandingEditorPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { platformBrandingTenantKey } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { LoginBackgroundOption } from "@/features/super-admin/types/platform-branding-page";
import { cn } from "@/lib/utils";

function normalizeHex(value: string, fallback = "#1E40AF"): string {
  const v = value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return v.toUpperCase();
  if (/^[0-9A-Fa-f]{6}$/.test(v)) return `#${v.toUpperCase()}`;
  return fallback;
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
  const [logoOptimisticUrl, setLogoOptimisticUrl] = useState<string | null>(null);
  const [faviconOptimisticUrl, setFaviconOptimisticUrl] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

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

  const applyPage = (page: Awaited<ReturnType<typeof fetchTenantBrandingPage>>) => {
    queryClient.setQueryData(platformBrandingTenantKey(tenantId), page);
    void queryClient.invalidateQueries({ queryKey: ["super-admin", "branding-asset", tenantId] });
  };

  const logoMutation = useMutation({
    mutationFn: (file: File) => uploadTenantBrandingAsset(tenantId, "logo", file),
    onMutate: (file) => {
      const url = URL.createObjectURL(file);
      setLogoOptimisticUrl(url);
      return { url };
    },
    onSuccess: (page) => {
      applyPage(page);
      setLogoOptimisticUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    },
    onError: (err, _file, ctx) => {
      if (ctx?.url) URL.revokeObjectURL(ctx.url);
      setLogoOptimisticUrl(null);
      setFeedback({
        open: true,
        title: "Logo upload failed",
        message: err instanceof Error ? err.message : "Could not upload logo",
      });
    },
  });

  const faviconMutation = useMutation({
    mutationFn: (file: File) => uploadTenantBrandingAsset(tenantId, "favicon", file),
    onMutate: (file) => {
      const url = URL.createObjectURL(file);
      setFaviconOptimisticUrl(url);
      return { url };
    },
    onSuccess: (page) => {
      applyPage(page);
      setFaviconOptimisticUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    },
    onError: (err, _file, ctx) => {
      if (ctx?.url) URL.revokeObjectURL(ctx.url);
      setFaviconOptimisticUrl(null);
      setFeedback({
        open: true,
        title: "Favicon upload failed",
        message: err instanceof Error ? err.message : "Could not upload favicon",
      });
    },
  });

  useEffect(() => {
    return () => {
      if (logoOptimisticUrl) URL.revokeObjectURL(logoOptimisticUrl);
      if (faviconOptimisticUrl) URL.revokeObjectURL(faviconOptimisticUrl);
    };
  }, [logoOptimisticUrl, faviconOptimisticUrl]);

  const logoCachedUrl = useBrandingAssetObjectUrl(tenantId, data?.logo.file_id);
  const faviconCachedUrl = useBrandingAssetObjectUrl(tenantId, data?.favicon.file_id);
  const logoPreviewUrl = logoOptimisticUrl ?? logoCachedUrl;
  const faviconPreviewUrl = faviconOptimisticUrl ?? faviconCachedUrl;

  if (isLoading && !data) return <BrandingEditorPageSkeleton />;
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
              <BrandingUploadedFile
                tenantId={tenantId}
                field={data.logo}
                pending={logoMutation.isPending}
                optimisticPreviewUrl={logoPreviewUrl}
              />
              <label
                className={cn(
                  "mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] py-3 text-sm text-[#64748b]",
                  logoMutation.isPending && "pointer-events-none opacity-60",
                )}
              >
                <Upload className="size-4" />
                {data.logo.file_name ? "Replace logo (SVG or PNG)" : "Upload logo (SVG or PNG)"}
                <input
                  ref={logoInputRef}
                  type="file"
                  className="hidden"
                  accept=".svg,.png,.webp,image/svg+xml,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) logoMutation.mutate(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            <div>
              <span className="text-sm font-medium text-[#334155]">Favicon</span>
              <BrandingUploadedFile
                tenantId={tenantId}
                field={data.favicon}
                pending={faviconMutation.isPending}
                optimisticPreviewUrl={faviconPreviewUrl}
              />
              <label
                className={cn(
                  "mt-1.5 flex cursor-pointer flex-col items-center rounded-lg border border-dashed border-[#cbd5e1] px-4 py-8 text-center text-sm text-[#64748b]",
                  faviconMutation.isPending && "pointer-events-none opacity-60",
                  data.favicon.file_name && "py-4",
                )}
              >
                <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-[#f1f5f9]">
                  <Upload className="size-[18px] text-[#64748b]" />
                </span>
                <span>
                  <span className="font-medium text-[#2563eb]">
                    {data.favicon.file_name ? "Replace favicon" : "Click to upload"}
                  </span>
                  {!data.favicon.file_name ? " or drag and drop" : null}
                </span>
                <span className="mt-1 text-xs">Upload 32×32 PNG or ICO</span>
                <input
                  ref={faviconInputRef}
                  type="file"
                  className="hidden"
                  accept=".png,.ico,image/png,image/x-icon"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) faviconMutation.mutate(file);
                    e.target.value = "";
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
                  value={normalizeHex(form.primary_color, "#1E40AF")}
                  onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value.toUpperCase() }))}
                />
                <input
                  className="flex-1 font-mono text-sm uppercase"
                  value={form.primary_color}
                  onChange={(e) => setForm((f) => ({ ...f, primary_color: e.target.value }))}
                  onBlur={(e) =>
                    setForm((f) => ({ ...f, primary_color: normalizeHex(e.target.value, f.primary_color) }))
                  }
                />
              </span>
            </label>

            <label className="block text-sm font-medium text-[#334155]">
              Accent colour
              <span className="mt-1.5 flex items-center gap-2 rounded-lg border border-[#cbd5e1] px-3 py-2">
                <input
                  type="color"
                  className="size-6 cursor-pointer border-0 bg-transparent p-0"
                  value={normalizeHex(form.accent_color, "#64748B")}
                  onChange={(e) => setForm((f) => ({ ...f, accent_color: e.target.value.toUpperCase() }))}
                />
                <input
                  className="flex-1 font-mono text-sm uppercase"
                  value={form.accent_color}
                  onChange={(e) => setForm((f) => ({ ...f, accent_color: e.target.value }))}
                  onBlur={(e) =>
                    setForm((f) => ({ ...f, accent_color: normalizeHex(e.target.value, f.accent_color) }))
                  }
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
            tenantId={tenantId}
            displayName={form.display_name}
            initials={initials}
            primaryColor={normalizeHex(form.primary_color, "#1E40AF")}
            accentColor={normalizeHex(form.accent_color, "#64748B")}
            previewDomain={data.preview_domain}
            tagline={data.login_tagline}
            loginBackground={form.login_background}
            logoFileId={data.logo.file_id}
            faviconFileId={data.favicon.file_id}
            logoPreviewUrl={logoPreviewUrl}
            faviconPreviewUrl={faviconPreviewUrl}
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
        tone={feedback.title.includes("failed") ? "error" : "success"}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
    </div>
  );
}