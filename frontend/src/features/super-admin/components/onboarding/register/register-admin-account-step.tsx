"use client";

import { Eye, EyeOff, Info, Plus, Trash2, UserCog } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  WizardField,
  wizardInputClass,
} from "@/features/super-admin/components/onboarding/register/register-wizard-fields";
import { cn } from "@/lib/utils";

const inputClass = wizardInputClass;

export type CollegeAdminDraftRow = {
  login_id: string;
  password: string;
  password_confirm: string;
  full_name: string;
  email: string;
  title: string;
  phone: string;
};

function emptyAdminRow(): CollegeAdminDraftRow {
  return {
    login_id: "",
    password: "",
    password_confirm: "",
    full_name: "",
    email: "",
    title: "",
    phone: "",
  };
}

function rowFromLegacy(data: Record<string, unknown>): CollegeAdminDraftRow {
  return {
    login_id: (data.login_id as string) ?? "",
    password: (data.password as string) ?? "",
    password_confirm: (data.password as string) ?? "",
    full_name: (data.full_name as string) ?? "",
    email: (data.email as string) ?? "",
    title: (data.title as string) ?? "",
    phone: (data.phone as string) ?? "",
  };
}

type Props = {
  data: Record<string, unknown>;
  institution?: Record<string, unknown>;
  fieldErrors?: Record<string, string>;
  onChange: (patch: Record<string, unknown>) => void;
};

export function RegisterAdminAccountStep({ data, institution, fieldErrors = {}, onChange }: Props) {
  const seededRef = useRef(false);
  const [visiblePasswordIndex, setVisiblePasswordIndex] = useState<number | null>(null);

  const collegeCode = String(data.college_code ?? institution?.short_code ?? "")
    .trim()
    .toUpperCase();

  const rows = (data.college_admins as CollegeAdminDraftRow[] | undefined) ?? [];

  useLayoutEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    const patch: Record<string, unknown> = {};
    const code = String(institution?.short_code ?? "").trim().toUpperCase();
    if (code && !data.college_code) patch.college_code = code;
    if (!data.college_admins) {
      const legacy = rowFromLegacy(data);
      const hasLegacy = legacy.full_name || legacy.email || legacy.login_id;
      patch.college_admins = hasLegacy ? [legacy] : [emptyAdminRow()];
    }
    if (Object.keys(patch).length > 0) onChange(patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed once
  }, []);

  useEffect(() => {
    const code = String(institution?.short_code ?? "").trim().toUpperCase();
    if (code && String(data.college_code ?? "").toUpperCase() !== code) {
      onChange({ college_code: code });
    }
  }, [institution?.short_code, data.college_code, onChange]);

  const setRows = (next: CollegeAdminDraftRow[]) => {
    onChange({ college_admins: next });
  };

  const updateRow = (index: number, patch: Partial<CollegeAdminDraftRow>) => {
    setRows(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const addRow = () => setRows([...rows, emptyAdminRow()]);
  const removeRow = (index: number) => {
    if (rows.length <= 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const rowError = (index: number, key: keyof CollegeAdminDraftRow): string | undefined => {
    const indexed = fieldErrors[`admin_${String(key)}_${index}`];
    if (indexed) return indexed;
    if (index === 0) {
      return fieldErrors[`admin_${String(key)}`] ?? fieldErrors[key];
    }
    return undefined;
  };

  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">College administrators</h2>
      <p className="mt-1 text-sm text-[#64748b]">
        Create one or more college admin accounts. They sign in with <span className="font-medium">college code</span>
        , <span className="font-medium">login ID</span>, and <span className="font-medium">password</span>.
      </p>

      <div className="mt-5 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3.5 text-sm text-[#1e40af]">
        <p className="flex gap-2">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Portal sign-in: college code <span className="font-semibold">{collegeCode || "—"}</span> + administrator
            login ID + password. Work email is optional (notifications only).
          </span>
        </p>
      </div>

      <div className="mt-6">
        <WizardField
          label="College code"
          required
          hint="Same as institution short code · used on the college login screen"
          error={fieldErrors.college_code}
        >
          <input
            className={cn(inputClass, "font-mono uppercase tracking-wide")}
            value={collegeCode}
            readOnly
            aria-readonly
          />
        </WizardField>
      </div>

      {fieldErrors.college_admins ? (
        <p className="mt-4 text-sm font-medium text-[#dc2626]">{fieldErrors.college_admins}</p>
      ) : null}

      <ul className="mt-6 space-y-4">
        {rows.map((row, index) => {
          const isPrimary = index === 0;
          const showPassword = visiblePasswordIndex === index;
          return (
            <li key={index} className="rounded-xl border border-[#e2e8f0] bg-[#fafbfc] p-4 sm:p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-white text-[#2563eb] shadow-sm">
                    <UserCog className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#0f172a]">
                      {isPrimary ? "Primary administrator" : `Administrator ${index + 1}`}
                    </p>
                    <p className="text-xs text-[#64748b]">
                      {isPrimary ? "Main account created at provisioning" : "Additional college admin"}
                    </p>
                  </div>
                </div>
                {!isPrimary ? (
                  <button
                    type="button"
                    className="inline-flex size-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-white hover:text-[#dc2626]"
                    onClick={() => removeRow(index)}
                    title="Remove administrator"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <WizardField label="Full name" required error={rowError(index, "full_name")}>
                  <input
                    className={inputClass}
                    value={row.full_name}
                    onChange={(e) => updateRow(index, { full_name: e.target.value })}
                  />
                </WizardField>
                <WizardField label="Login ID" required hint="Letters, numbers, . _ -" error={rowError(index, "login_id")}>
                  <input
                    className={cn(inputClass, "font-mono text-sm")}
                    value={row.login_id}
                    onChange={(e) => updateRow(index, { login_id: e.target.value.replace(/\s/g, "") })}
                    placeholder="principal01"
                    autoComplete="off"
                  />
                </WizardField>
                <WizardField
                  label="Work email"
                  hint="Optional · leave blank if admins sign in with login ID only"
                  error={rowError(index, "email") ?? fieldErrors[`admin_email_${index}`]}
                >
                  <input
                    type="email"
                    className={inputClass}
                    value={row.email}
                    onChange={(e) => updateRow(index, { email: e.target.value })}
                    placeholder="principal@college.ac.in"
                  />
                </WizardField>
                <WizardField label="Title / role" error={rowError(index, "title")}>
                  <input
                    className={inputClass}
                    value={row.title}
                    onChange={(e) => updateRow(index, { title: e.target.value })}
                    placeholder="Principal"
                  />
                </WizardField>
                <WizardField label="Admin password" required error={rowError(index, "password")}>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      className={cn(inputClass, "pr-10")}
                      value={row.password}
                      onChange={(e) => updateRow(index, { password: e.target.value })}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748b] hover:text-[#334155]"
                      onClick={() => setVisiblePasswordIndex(showPassword ? null : index)}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </WizardField>
                <WizardField label="Confirm password" required error={rowError(index, "password_confirm")}>
                  <input
                    type="password"
                    className={inputClass}
                    value={row.password_confirm}
                    onChange={(e) => updateRow(index, { password_confirm: e.target.value })}
                    autoComplete="new-password"
                  />
                </WizardField>
                <WizardField label="Mobile" className="sm:col-span-2" error={rowError(index, "phone")}>
                  <input
                    className={inputClass}
                    value={row.phone}
                    onChange={(e) => updateRow(index, { phone: e.target.value })}
                  />
                </WizardField>
              </div>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={addRow}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-dashed border-[#cbd5e1] px-4 py-2.5 text-sm font-medium text-[#334155] hover:border-[#94a3b8] hover:bg-[#f8fafc]"
      >
        <Plus className="size-4" />
        Add another college administrator
      </button>
    </div>
  );
}