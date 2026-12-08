"use client";

import { AlertTriangle, FileImage, Upload, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";

import {
  WizardField,
  wizardInputClass,
} from "@/features/super-admin/components/onboarding/register/register-wizard-fields";
import {
  INVALID_DOMAIN_HINT,
  isValidHostname,
  normalizeHostnameInput,
} from "@/features/super-admin/components/onboarding/register/register-domain-validation";
import { cn } from "@/lib/utils";

const inputClass = wizardInputClass;

function normalizeHex(value: string, fallback: string): string {
  const v = value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return v.toUpperCase();
  if (/^[0-9A-Fa-f]{6}$/.test(v)) return `#${v.toUpperCase()}`;
  return fallback;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cnameHostFromCustomDomain(custom: string): string {
  const trimmed = custom.trim();
  if (!trimmed) return "erp";
  const first = trimmed.split(".")[0];
  return first || "erp";
}

type Props = {
  data: Record<string, unknown>;
  institution?: Record<string, unknown>;
  fieldErrors?: Record<string, string>;
  onChange: (patch: Record<string, unknown>) => void;
};

export function RegisterDomainBrandingStep({ data, institution, fieldErrors = {}, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const set = (key: string, value: string | number | null) => onChange({ [key]: value });

  const primary = normalizeHex((data.primary_color as string) ?? "", "#0F766E");
  const secondary = normalizeHex((data.secondary_color as string) ?? "", "#0F172A");
  const customDomain = (data.custom_domain as string) ?? "";
  const platformSubdomain = (data.platform_subdomain as string) ?? "";
  const logoName = (data.logo_file_name as string) ?? "";
  const logoSizeDisplay = (data.logo_file_size_display as string) ?? "";
  const logoType = (data.logo_file_type as string) ?? "SVG";

  const defaultsSeededRef = useRef(false);
  useLayoutEffect(() => {
    if (defaultsSeededRef.current) return;
    defaultsSeededRef.current = true;
    const patch: Record<string, unknown> = {};
    const shortCode = String(institution?.short_code ?? "")
      .trim()
      .toLowerCase();
    const currentSub = String(data.platform_subdomain ?? "").trim();
    if (!currentSub && shortCode) {
      patch.platform_subdomain = `${shortCode}.collegeerp.io`;
    }
    if (!data.primary_color) patch.primary_color = "#0F766E";
    if (!data.secondary_color) patch.secondary_color = "#0F172A";
    if (Object.keys(patch).length > 0) onChange(patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed once when step mounts
  }, []);

  const onLogoPick = (file: File | null) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE";
    onChange({
      logo_file_name: file.name,
      logo_file_size_bytes: file.size,
      logo_file_size_display: formatFileSize(file.size),
      logo_file_type: ext,
    });
  };

  const cnameHost = cnameHostFromCustomDomain(customDomain);
  const subInvalid = platformSubdomain.trim().length > 0 && !isValidHostname(platformSubdomain);
  const customInvalid = customDomain.trim().length > 0 && !isValidHostname(customDomain);

  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Domain &amp; branding</h2>
      <p className="mt-1 text-sm text-[#64748b]">
        Set the college portal web address (hostname). These are not email addresses — do not use{" "}
        <span className="font-medium">@</span>.
      </p>

      <div className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-sm text-[#475569]">
        <p className="font-medium text-[#334155]">What to enter</p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-[#64748b]">
          <li>
            <span className="text-[#334155]">Platform subdomain</span> — your college on our platform, e.g.{" "}
            <span className="font-mono text-xs">see.collegeerp.io</span>
          </li>
          <li>
            <span className="text-[#334155]">Custom domain</span> (optional) — your own site name, e.g.{" "}
            <span className="font-mono text-xs">erp.see.ac.in</span>
          </li>
          <li>College login (code + admin ID + password) is configured on the Admin Account step, not here.</li>
        </ul>
      </div>

      <div className="mt-6 space-y-5">
        <WizardField
          label="Platform subdomain"
          required
          hint="Hostname only · live immediately after provisioning · e.g. see.collegeerp.io"
          error={fieldErrors.platform_subdomain}
        >
          <input
            className={inputClass}
            value={platformSubdomain}
            onChange={(e) => set("platform_subdomain", normalizeHostnameInput(e.target.value))}
            placeholder="see.collegeerp.io"
            inputMode="url"
            autoComplete="off"
          />
        </WizardField>

        <WizardField
          label="Custom domain"
          hint="Optional hostname · e.g. erp.see.ac.in (no @)"
          error={fieldErrors.custom_domain}
        >
          <input
            className={inputClass}
            value={customDomain}
            onChange={(e) => set("custom_domain", normalizeHostnameInput(e.target.value))}
            placeholder="erp.see.ac.in"
            inputMode="url"
            autoComplete="off"
          />
        </WizardField>
        {subInvalid ? (
          <p className="text-xs font-medium text-[#dc2626]">{INVALID_DOMAIN_HINT}</p>
        ) : null}
        {customInvalid ? (
          <p className="text-xs font-medium text-[#dc2626]">{INVALID_DOMAIN_HINT}</p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <WizardField label="Primary colour">
            <div className="flex gap-2">
              <label className="relative shrink-0 cursor-pointer">
                <span
                  className="block size-10 rounded-lg border border-[#e2e8f0] shadow-inner"
                  style={{ backgroundColor: primary }}
                />
                <input
                  type="color"
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  value={primary}
                  onChange={(e) => set("primary_color", e.target.value.toUpperCase())}
                />
              </label>
              <input
                className={cn(inputClass, "font-mono text-xs uppercase tracking-wide")}
                value={primary}
                onChange={(e) => set("primary_color", normalizeHex(e.target.value, primary))}
                maxLength={7}
              />
            </div>
          </WizardField>

          <WizardField label="Secondary colour">
            <div className="flex gap-2">
              <label className="relative shrink-0 cursor-pointer">
                <span
                  className="block size-10 rounded-lg border border-[#e2e8f0] shadow-inner"
                  style={{ backgroundColor: secondary }}
                />
                <input
                  type="color"
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  value={secondary}
                  onChange={(e) => set("secondary_color", e.target.value.toUpperCase())}
                />
              </label>
              <input
                className={cn(inputClass, "font-mono text-xs uppercase tracking-wide")}
                value={secondary}
                onChange={(e) => set("secondary_color", normalizeHex(e.target.value, secondary))}
                maxLength={7}
              />
            </div>
          </WizardField>
        </div>

        <WizardField label="College logo">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/svg+xml,image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              onLogoPick(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
          {logoName ? (
            <div className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#fafbfc] px-4 py-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#64748b] shadow-sm">
                <FileImage className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0f172a]">{logoName}</p>
                <p className="text-xs text-[#64748b]">
                  {logoType} · {logoSizeDisplay || "—"}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-white hover:text-[#334155]"
                title="Remove logo"
                onClick={() =>
                  onChange({
                    logo_file_name: "",
                    logo_file_size_bytes: null,
                    logo_file_size_display: "",
                    logo_file_type: "",
                  })
                }
              >
                <X className="size-4" />
              </button>
              <button
                type="button"
                className="inline-flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-white hover:text-[#334155]"
                title="Replace logo"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#cbd5e1] bg-[#fafbfc] px-4 py-8 text-center transition-colors hover:border-[#94a3b8] hover:bg-[#f8fafc]"
            >
              <Upload className="size-6 text-[#64748b]" aria-hidden />
              <span className="text-sm font-medium text-[#334155]">Upload college logo</span>
              <span className="text-xs text-[#94a3b8]">SVG, PNG, or JPG · stored with the draft until provisioning</span>
            </button>
          )}
        </WizardField>

        <div className="flex gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3.5 text-sm text-[#92400e]">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#d97706]" aria-hidden />
          <div>
            <p className="font-semibold text-[#92400e]">DNS verification pending</p>
            <p className="mt-1 leading-relaxed text-[#a16207]">
              {customDomain.trim() && isValidHostname(customDomain) ? (
                <>
                  Add CNAME <span className="font-semibold">{cnameHost}</span> →{" "}
                  <span className="font-semibold">tenants.collegeerp.io</span> at your DNS provider. We check
                  every 10 minutes for up to 72 hours.
                </>
              ) : customDomain.trim() ? (
                <>Enter a valid custom hostname (e.g. erp.see.ac.in) to see DNS instructions.</>
              ) : (
                <>
                  Add a custom domain above, then create CNAME <span className="font-semibold">erp</span> →{" "}
                  <span className="font-semibold">tenants.collegeerp.io</span> at your DNS provider. We check every
                  10 minutes for up to 72 hours.
                </>
              )}
            </p>
            {platformSubdomain.trim() && isValidHostname(platformSubdomain) ? (
              <p className="mt-2 text-xs text-[#b45309]">
                Platform URL after provisioning:{" "}
                <span className="font-medium">{platformSubdomain.trim()}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">Brand preview</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span
              className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-semibold text-white shadow-sm"
              style={{ backgroundColor: primary }}
            >
              Primary button
            </span>
            <span
              className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-semibold text-white"
              style={{ backgroundColor: secondary, borderColor: secondary }}
            >
              Header bar
            </span>
            {logoName ? (
              <span className="inline-flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155]">
                <FileImage className="size-3.5 text-[#64748b]" aria-hidden />
                {logoName}
              </span>
            ) : null}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#64748b]">
            Colours apply to the college portal theme after provisioning. Logo files are kept on this draft until
            the tenant is created.
          </p>
        </div>
      </div>
    </div>
  );
}