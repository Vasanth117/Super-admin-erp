"use client";

import { cn } from "@/lib/utils";

type Props = {
  displayName: string;
  initials: string;
  primaryColor: string;
  accentColor: string;
  previewDomain: string;
  tagline?: string;
};

export function BrandingLoginPreview({
  displayName,
  initials,
  primaryColor,
  accentColor,
  previewDomain,
  tagline = "Student & Staff Portal",
}: Props) {
  const shortName = displayName.length > 28 ? `${displayName.slice(0, 26)}…` : displayName;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-start gap-6">
        <div className="w-full max-w-[440px] overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-sm">
          <div className="flex h-9 items-center gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-3">
            <span className="size-2 rounded-full bg-[#fca5a5]" />
            <span className="size-2 rounded-full bg-[#fcd34d]" />
            <span className="size-2 rounded-full bg-[#86efac]" />
            <span className="ml-2 truncate rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[#64748b]">
              {previewDomain}
            </span>
          </div>
          <div className="flex h-[260px]">
            <div
              className="flex w-[198px] flex-col justify-center px-6 text-white"
              style={{ backgroundColor: primaryColor }}
            >
              <span className="flex size-10 items-center justify-center rounded-md bg-white/15 text-sm font-semibold">
                {initials}
              </span>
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
                style={{ backgroundColor: primaryColor }}
              >
                Sign in
              </button>
              <button type="button" className="mt-3 text-left text-[11px] font-medium" style={{ color: accentColor }}>
                Forgot password?
              </button>
            </div>
          </div>
        </div>

        <div className="w-[170px] rounded-[28px] border-[6px] border-[#0f172a] bg-white p-4 shadow-sm">
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-[11px] font-semibold text-white",
            )}
            style={{ backgroundColor: primaryColor }}
          >
            {initials}
          </span>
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
            style={{ backgroundColor: primaryColor }}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}