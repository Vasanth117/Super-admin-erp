"use client";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export const wizardInputClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-[0_1px_2px_rgba(15,23,42,0.04)] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#dbeafe]";

export const wizardLabelClass = "mb-1.5 block text-sm font-medium text-[#334155]";
export const wizardHintClass = "mt-1 text-xs text-[#94a3b8]";

export function WizardField({
  label,
  required,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className={wizardLabelClass}>
        {label}
        {required ? <span className="text-[#dc2626]"> *</span> : null}
      </span>
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-[#dc2626]">{error}</p> : null}
      {hint && !error ? <p className={wizardHintClass}>{hint}</p> : null}
    </label>
  );
}

export function WizardLocationInfo({ children }: { children: React.ReactNode }) {
  return (
    <div className="sm:col-span-2 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3.5 py-2.5 text-sm leading-relaxed text-[#1e40af]">
      {children}
    </div>
  );
}

export function WizardCityInput({
  value,
  onChange,
  placeholder,
  disabled,
  suggestions,
  listId,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  suggestions: { value: string; label: string }[];
  listId: string;
}) {
  return (
    <>
      <input
        type="text"
        list={suggestions.length > 0 ? listId : undefined}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          wizardInputClass,
          disabled && "cursor-not-allowed bg-[#f8fafc] text-[#94a3b8]",
        )}
        autoComplete="address-level2"
      />
      {suggestions.length > 0 ? (
        <datalist id={listId}>
          {suggestions.map((o) => (
            <option key={o.value} value={o.value} label={o.label} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}

export function WizardSelect({
  value,
  onChange,
  placeholder,
  options,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          wizardInputClass,
          "appearance-none pr-9",
          disabled && "cursor-not-allowed bg-[#f8fafc] text-[#94a3b8]",
        )}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
    </div>
  );
}