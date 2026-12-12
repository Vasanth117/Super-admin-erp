"use client";

import { BrandingAssetImage } from "@/features/super-admin/components/branding/branding-asset-image";
import type { LoginBackgroundOption } from "@/features/super-admin/types/platform-branding-page";
import { cn } from "@/lib/utils";

type Props = {
  tenantId: string;
  displayName: string;
  initials: string;
  primaryColor: string;
  accentColor: string;
  previewDomain: string;
  tagline?: string;
  loginBackground?: LoginBackgroundOption;
  logoPreviewUrl?: string | null;
  faviconPreviewUrl?: string | null;
  logoFileId?: string | null;
  faviconFileId?: string | null;
};

function panelBackground(
  mode: LoginBackgroundOption | undefined,
  primaryColor: string,
): React.CSSProperties {
  if (mode === "gradient") {
    return {
      background: `linear-gradient(145deg, ${primaryColor} 0%, color-mix(in srgb, ${primaryColor} 55%, #0f172a) 100%)`,
    };
  }
  if (mode === "photo") {
    return {
      backgroundColor: primaryColor,
      backgroundImage:
        "linear-gradient(rgba(15,23,42,0.35), rgba(15,23,42,0.35)), radial-gradient(circle at 20% 20%, rgba(255,255,255,0.15), transparent 55%)",
    };
  }
  return { backgroundColor: primaryColor };
}

function LogoMark({
  tenantId,
  logoPreviewUrl,
  logoFileId,
  initials,
  className,
}: {
  tenantId: string;
  logoPreviewUrl?: string | null;
  logoFileId?: string | null;
  initials: string;
  className?: string;
}) {
  const boxClass = cn("size-10 shrink-0 overflow-hidden rounded-md bg-white shadow-sm", className);

  if (logoPreviewUrl || logoFileId) {
    return (
      <BrandingAssetImage
        tenantId={tenantId}
        fileId={logoFileId}
        srcOverride={logoPreviewUrl}
        alt=""
        className={cn(boxClass, "object-contain p-1")}
        fallback={
          <span
            className={cn(
              "flex items-center justify-center rounded-md bg-white/20 text-sm font-semibold text-white",
              boxClass,
            )}
          >
            {initials}
          </span>
        }
      />
    );
  }

  return (
    <span
      className={cn(
        "flex items-center justify-center rounded-md bg-white/15 text-sm font-semibold text-white",
        boxClass,
      )}
    >
      {initials}
    </span>
  );
}

export function BrandingLoginPreview({
  tenantId,
  displayName,
  initials,
  primaryColor,
  accentColor,
  previewDomain,
  tagline = "Student & Staff Portal",
  loginBackground = "brand_panel",
  logoPreviewUrl,
  faviconPreviewUrl,
  logoFileId,
  faviconFileId,
}: Props) {
  const shortName = displayName.length > 28 ? `${displayName.slice(0, 26)}…` : displayName;
  const panelStyle = panelBackground(loginBackground, primaryColor);
  const safePrimary = /^#[0-9A-Fa-f]{6}$/.test(primaryColor) ? primaryColor : "#1E40AF";
  const safeAccent = /^#[0-9A-Fa-f]{6}$/.test(accentColor) ? accentColor : "#64748B";

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-start gap-6">
        <div className="w-full max-w-[440px] overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-sm">
          <div className="flex h-9 items-center gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-3">
            <span className="size-2 rounded-full bg-[#fca5a5]" />
            <span className="size-2 rounded-full bg-[#fcd34d]" />
            <span className="size-2 rounded-full bg-[#86efac]" />
            <span className="ml-2 flex min-w-0 items-center gap-1.5 truncate rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#64748b]">
              {faviconPreviewUrl || faviconFileId ? (
                <BrandingAssetImage
                  tenantId={tenantId}
                  fileId={faviconFileId}
                  srcOverride={faviconPreviewUrl}
                  alt=""
                  className="size-3.5 shrink-0"
                />
              ) : null}
              {previewDomain}
            </span>
          </div>
          <div className="flex h-[260px]">
            <div className="flex w-[198px] flex-col justify-center px-6 text-white" style={panelStyle}>
              <LogoMark
                tenantId={tenantId}
                logoFileId={logoFileId}
                logoPreviewUrl={logoPreviewUrl}
                initials={initials}
              />
              <p className="mt-3 text-sm font-semibold leading-snug">{shortName}</p>
              <p className="mt-1 text-xs text-white/80">{tagline}</p>
            </div>
            <div className="flex flex-1 flex-col justify-center px-7">
              <p className="text-sm font-medium text-[#0f172a]">Sign in to your account</p>
              <div className="mt-3 h-9 rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 text-xs leading-9 text-[#94a3b8]">
                Email or username
              </div>
              <div className="mt-3 h-9 rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 text-xs leading-9 text-[#94a3b8]">
                Password
              </div>
              <button
                type="button"
                className="mt-3 h-9 rounded-md text-xs font-medium text-white"
                style={{ backgroundColor: safePrimary }}
              >
                Sign in
              </button>
              <button type="button" className="mt-3 text-left text-[11px] font-medium" style={{ color: safeAccent }}>
                Forgot password?
              </button>
            </div>
          </div>
        </div>

        <div className="w-[170px] rounded-[28px] border-[6px] border-[#0f172a] bg-white p-4 shadow-sm">
          <LogoMark
            tenantId={tenantId}
            logoFileId={logoFileId}
            logoPreviewUrl={logoPreviewUrl}
            initials={initials}
            className="size-8 text-[11px]"
          />
          <p className="mt-2 text-[11px] font-semibold text-[#0f172a]">{shortName}</p>
          <div className="mt-2 h-7 rounded border border-[#e2e8f0] bg-[#f8fafc] px-2 text-[10px] leading-7 text-[#94a3b8]">
            Email
          </div>
          <div className="mt-2 h-7 rounded border border-[#e2e8f0] bg-[#f8fafc] px-2 text-[10px] leading-7 text-[#94a3b8]">
            Password
          </div>
          <button
            type="button"
            className="mt-2 h-7 w-full rounded text-[10px] font-medium text-white"
            style={{ backgroundColor: safePrimary }}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}