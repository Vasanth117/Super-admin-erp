"use client";

import { cn } from "@/lib/utils";

export const settingsFieldClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

export const settingsSelectClass = cn(settingsFieldClass, "appearance-none py-2 pr-9");

export const settingsTextareaClass =
  "min-h-[88px] w-full rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-sm text-[#0f172a] shadow-sm";

export function SettingsToggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 p-0 shadow-none transition-colors",
        "appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/35 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-out",
          checked ? "left-5" : "left-0.5",
        )}
      />
    </button>
  );
}

export function SettingsSectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-[#0f172a]">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export function SettingsLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="text-xs font-medium text-[#64748b]">
      {children}
      {required ? <span className="text-[#ef4444]"> *</span> : null}
    </label>
  );
}

const ENV_DOT: Record<string, string> = {
  success: "bg-[#22c55e]",
  warning: "bg-[#f59e0b]",
  violet: "bg-[#8b5cf6]",
};

export function EnvLabelColour({ tone, label }: { tone: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-[#334155]">
      <span className={cn("size-2 rounded-full", ENV_DOT[tone] ?? "bg-[#94a3b8]")} aria-hidden />
      {label}
    </span>
  );
}