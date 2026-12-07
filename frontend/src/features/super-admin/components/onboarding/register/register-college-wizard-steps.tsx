"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import {
  fetchRegistrationLocationCities,
  fetchRegistrationLocationCountries,
  fetchRegistrationLocationDistricts,
  fetchRegistrationLocationStates,
} from "@/features/super-admin/api/registration-wizard";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { RegisterAdminAccountStep } from "@/features/super-admin/components/onboarding/register/register-admin-account-step";
import { RegisterDomainBrandingStep } from "@/features/super-admin/components/onboarding/register/register-domain-branding-step";
import { RegisterPlanStep } from "@/features/super-admin/components/onboarding/register/register-plan-step";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import {
  WizardCityInput,
  WizardField,
  WizardLocationInfo,
  WizardSelect,
  wizardInputClass,
} from "@/features/super-admin/components/onboarding/register/register-wizard-fields";
import type {
  PlatformUserRow,
  RegistrationWizardConfig,
} from "@/features/super-admin/types/registration-wizard";
import { cn } from "@/lib/utils";

const inputClass = wizardInputClass;

type Props = {
  step: number;
  stepKey: string;
  config: RegistrationWizardConfig;
  formData: Record<string, Record<string, unknown>>;
  operators: PlatformUserRow[];
  fieldErrors: Record<string, string>;
  updateStepData: (key: string, patch: Record<string, unknown>) => void;
};

export function RegisterCollegeWizardSteps({
  step,
  stepKey,
  config,
  formData,
  operators,
  fieldErrors,
  updateStepData,
}: Props) {
  if (stepKey === "institution") {
    return (
      <InstitutionStep
        config={config}
        data={formData.institution ?? {}}
        fieldErrors={fieldErrors}
        onChange={(p) => updateStepData("institution", p)}
      />
    );
  }
  if (stepKey === "contacts") {
    return (
      <ContactsStep
        config={config}
        data={formData.contacts ?? {}}
        operators={operators}
        fieldErrors={fieldErrors}
        onChange={(p) => updateStepData("contacts", p)}
      />
    );
  }
  if (stepKey === "plan") {
    return (
      <RegisterPlanStep
        config={config}
        data={formData.plan ?? {}}
        fieldErrors={fieldErrors}
        onChange={(p) => updateStepData("plan", p)}
      />
    );
  }
  if (stepKey === "modules") {
    return (
      <ModulesStep
        config={config}
        planData={formData.plan ?? {}}
        data={formData.modules ?? {}}
        onChange={(p) => updateStepData("modules", p)}
      />
    );
  }
  if (stepKey === "domain_branding") {
    return (
      <RegisterDomainBrandingStep
        data={formData.domain_branding ?? {}}
        institution={formData.institution ?? {}}
        fieldErrors={fieldErrors}
        onChange={(p) => updateStepData("domain_branding", p)}
      />
    );
  }
  if (stepKey === "admin_account") {
    return (
      <RegisterAdminAccountStep
        data={formData.admin_account ?? {}}
        institution={formData.institution ?? {}}
        fieldErrors={fieldErrors}
        onChange={(p) => updateStepData("admin_account", p)}
      />
    );
  }
  if (stepKey === "data_import") {
    return <DataImportStep data={formData.data_import ?? {}} onChange={(p) => updateStepData("data_import", p)} />;
  }
  return <ReviewStep formData={formData} config={config} />;
}

function InstitutionStep({
  config,
  data,
  fieldErrors,
  onChange,
}: {
  config: RegistrationWizardConfig;
  data: Record<string, unknown>;
  fieldErrors: Record<string, string>;
  onChange: (p: Record<string, unknown>) => void;
}) {
  const set = (key: string, value: string) => onChange({ [key]: value });
  const selectedCountry = (data.country as string) ?? "IN";
  const isIndia = selectedCountry === "IN";
  const selectedState = (data.state as string) ?? "";
  const selectedDistrict = (data.district as string) ?? "";

  useEffect(() => {
    if (!data.country) {
      onChange({ country: "IN", timezone: (data.timezone as string) || "Asia/Kolkata" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- default country once
  }, []);

  const countriesQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationLocationCountries(),
    queryFn: fetchRegistrationLocationCountries,
    initialData: config.country_options,
    staleTime: 60_000 * 60,
  });

  const statesQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationLocationStates(selectedCountry),
    queryFn: () => fetchRegistrationLocationStates(selectedCountry),
    enabled: Boolean(selectedCountry),
    staleTime: 60_000 * 60,
  });

  const districtsQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationLocationDistricts(selectedCountry, selectedState),
    queryFn: () => fetchRegistrationLocationDistricts(selectedCountry, selectedState),
    enabled: isIndia && Boolean(selectedState),
    staleTime: 60_000 * 60,
  });

  const citiesQuery = useQuery({
    queryKey: superAdminQueryKeys.registrationLocationCities(selectedCountry, selectedState, selectedDistrict),
    queryFn: () => fetchRegistrationLocationCities(selectedCountry, selectedState, selectedDistrict),
    enabled: isIndia && Boolean(selectedState && selectedDistrict),
    staleTime: 60_000 * 60,
  });

  const countryOptions =
    countriesQuery.data?.length ? countriesQuery.data : (config.country_options ?? [{ value: "IN", label: "India" }]);
  const stateOptions = statesQuery.data ?? [];
  const districtOptions = districtsQuery.data ?? [];
  const cityOptions = citiesQuery.data ?? [];

  const onCountryChange = (value: string) =>
    onChange({
      country: value,
      state: "",
      district: "",
      city: "",
      timezone: value === "IN" ? "Asia/Kolkata" : data.timezone,
    });
  const onStateChange = (value: string) => onChange({ state: value, district: "", city: "" });
  const onDistrictChange = (value: string) => onChange({ district: value, city: "" });

  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Institution details</h2>
      <p className="mt-1 text-sm text-[#64748b]">Legal and identity information used on invoices and contracts.</p>
      <div className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <WizardField label="College name" required error={fieldErrors.college_name}>
          <input className={inputClass} value={(data.college_name as string) ?? ""} onChange={(e) => set("college_name", e.target.value)} />
        </WizardField>
        <WizardField label="Short code" required hint="Unique, 2–6 letters" error={fieldErrors.short_code}>
          <input className={inputClass} value={(data.short_code as string) ?? ""} onChange={(e) => set("short_code", e.target.value.toUpperCase())} maxLength={6} />
        </WizardField>
        <WizardField label="Institution type" required error={fieldErrors.institution_type}>
          <WizardSelect
            value={(data.institution_type as string) ?? ""}
            onChange={(v) => set("institution_type", v)}
            placeholder="Select…"
            options={config.institution_type_options}
          />
        </WizardField>
        <WizardField label="Affiliated university" required error={fieldErrors.affiliated_university}>
          <WizardSelect
            value={(data.affiliated_university as string) ?? ""}
            onChange={(v) => set("affiliated_university", v)}
            placeholder="Select…"
            options={config.university_options}
          />
        </WizardField>
        <WizardField label="Year established">
          <input className={inputClass} value={(data.year_established as string) ?? ""} onChange={(e) => set("year_established", e.target.value)} />
        </WizardField>
        <WizardField label="Accreditation">
          <WizardSelect
            value={(data.accreditation as string) ?? ""}
            onChange={(v) => set("accreditation", v)}
            placeholder="Select…"
            options={config.accreditation_options}
          />
        </WizardField>
        <WizardField label="GSTIN" className="sm:col-span-2">
          <input className={inputClass} value={(data.gstin as string) ?? ""} onChange={(e) => set("gstin", e.target.value)} />
        </WizardField>
        <WizardField label="Address" required className="sm:col-span-2" error={fieldErrors.address_line1}>
          <textarea
            className={cn(inputClass, "min-h-[96px] resize-y py-2.5 leading-relaxed")}
            value={(data.address_line1 as string) ?? ""}
            onChange={(e) => set("address_line1", e.target.value)}
          />
        </WizardField>
        <WizardLocationInfo>
          Select <strong className="font-semibold">Country</strong> first — states or provinces load automatically.
          For <strong className="font-semibold">India</strong>, pick district from the list, then <strong className="font-semibold">type</strong> the
          city (suggestions appear as you type). For other countries, enter the city after you pick the state. Fields
          marked * are required to continue.
        </WizardLocationInfo>
        <WizardField label="Country" required className="sm:col-span-2" error={fieldErrors.country}>
          <WizardSelect
            value={selectedCountry}
            onChange={onCountryChange}
            placeholder="Select…"
            options={countryOptions}
          />
        </WizardField>
        <WizardField label={isIndia ? "State" : "State / province"} required error={fieldErrors.state}>
          <WizardSelect
            value={selectedState}
            onChange={onStateChange}
            disabled={!selectedCountry || statesQuery.isFetching}
            placeholder={
              !selectedCountry ? "Select country first" : statesQuery.isFetching ? "Loading…" : "Select…"
            }
            options={stateOptions}
          />
        </WizardField>
        {isIndia ? (
          <>
            <WizardField label="District" required error={fieldErrors.district}>
              <WizardSelect
                value={selectedDistrict}
                onChange={onDistrictChange}
                disabled={!selectedState || districtsQuery.isFetching}
                placeholder={
                  !selectedState ? "Select state first" : districtsQuery.isFetching ? "Loading…" : "Select…"
                }
                options={districtOptions}
              />
            </WizardField>
          </>
        ) : null}
        <WizardField
          label="City"
          required
          error={fieldErrors.city}
          hint={isIndia ? "Type the city name or choose a suggestion from the list." : undefined}
        >
          <WizardCityInput
            value={(data.city as string) ?? ""}
            onChange={(v) => set("city", v)}
            disabled={isIndia ? !selectedDistrict : !selectedState}
            placeholder={
              isIndia
                ? !selectedDistrict
                  ? "Select district first"
                  : "Enter city name"
                : !selectedState
                  ? "Select state first"
                  : "Enter city name"
            }
            suggestions={isIndia ? cityOptions : []}
            listId={`register-city-${selectedCountry}-${selectedState}-${selectedDistrict}`.replace(/\s+/g, "-")}
          />
        </WizardField>
        <WizardField label="Time zone" required error={fieldErrors.timezone}>
          <WizardSelect
            value={(data.timezone as string) ?? "Asia/Kolkata"}
            onChange={(v) => set("timezone", v)}
            options={config.timezone_options}
          />
        </WizardField>
      </div>
    </div>
  );
}

function ContactsStep({
  config,
  data,
  operators,
  fieldErrors = {},
  onChange,
}: {
  config: RegistrationWizardConfig;
  data: Record<string, unknown>;
  operators: PlatformUserRow[];
  fieldErrors?: Record<string, string>;
  onChange: (p: Record<string, unknown>) => void;
}) {
  useEffect(() => {
    if (!data.college_contacts) {
      onChange({
        college_contacts: [{ role_label: "principal", name: "", email: "", phone: "", title: "" }],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed default contact row once
  }, []);

  const collegeContacts = (data.college_contacts as Record<string, string>[]) ?? [
    { role_label: "principal", name: "", email: "", phone: "", title: "" },
  ];
  const addCollegeContact = () => {
    onChange({
      college_contacts: [
        ...collegeContacts,
        { role_label: "principal", name: "", email: "", phone: "", title: "" },
      ],
    });
  };
  const updateContact = (index: number, patch: Record<string, string>) => {
    const next = collegeContacts.map((row, i) => (i === index ? { ...row, ...patch } : row));
    onChange({ college_contacts: next });
  };
  const removeContact = (index: number) => {
    if (collegeContacts.length <= 1) return;
    onChange({ college_contacts: collegeContacts.filter((_, i) => i !== index) });
  };
  const onSpecialist = (userId: string) => {
    const user = operators.find((o) => o.id === userId);
    onChange({
      assigned_specialist_user_id: userId,
      assigned_specialist_name: user?.full_name ?? null,
      assigned_owner_user_id: data.assigned_owner_user_id ?? userId,
    });
  };
  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Contacts & ownership</h2>
      <p className="mt-1 text-sm text-[#64748b]">
        Assign platform owners and college contacts for onboarding, support, and escalations.
      </p>
      <div className="mt-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <WizardField label="Institution email" required error={fieldErrors.institution_email}>
            <input
              type="email"
              className={inputClass}
              value={(data.institution_email as string) ?? ""}
              onChange={(e) => onChange({ institution_email: e.target.value })}
            />
          </WizardField>
          <WizardField label="Institution contact phone" required error={fieldErrors.institution_phone}>
            <input
              className={inputClass}
              value={(data.institution_phone as string) ?? ""}
              onChange={(e) => onChange({ institution_phone: e.target.value })}
            />
          </WizardField>
        </div>
        <WizardField label="Onboarding specialist (platform)" required error={fieldErrors.assigned_specialist_user_id}>
          <select
            className={inputClass}
            value={(data.assigned_specialist_user_id as string) ?? ""}
            onChange={(e) => onSpecialist(e.target.value)}
          >
            <option value="">Select operator…</option>
            {operators.map((o) => (
              <option key={o.id} value={o.id}>{o.full_name} · {o.email}</option>
            ))}
          </select>
        </WizardField>
        <WizardField label="Tenant onboarding owner (platform)">
          <select
            className={inputClass}
            value={(data.assigned_owner_user_id as string) ?? ""}
            onChange={(e) => onChange({ assigned_owner_user_id: e.target.value })}
          >
            <option value="">Same as specialist</option>
            {operators.map((o) => (
              <option key={o.id} value={o.id}>{o.full_name}</option>
            ))}
          </select>
        </WizardField>
        <p className="text-sm font-medium text-[#334155]">College contacts</p>
        {fieldErrors.college_contacts ? (
          <p className="text-xs font-medium text-[#dc2626]">{fieldErrors.college_contacts}</p>
        ) : null}
        {collegeContacts.map((row, index) => (
          <div key={index} className="rounded-lg border border-[#e2e8f0] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#64748b]">
                Contact {index + 1}
                {index === 0 ? <span className="font-normal"> · primary</span> : null}
              </p>
              {collegeContacts.length > 1 ? (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#dc2626] transition-colors hover:bg-[#fef2f2]"
                  onClick={() => removeContact(index)}
                >
                  <Trash2 className="size-3.5" aria-hidden />
                  Remove
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <WizardField label="Role">
                <select
                  className={inputClass}
                  value={row.role_label ?? "principal"}
                  onChange={(e) => updateContact(index, { role_label: e.target.value })}
                >
                  {config.college_contact_role_options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </WizardField>
              <WizardField label="Name" required>
                <input className={inputClass} value={row.name ?? ""} onChange={(e) => updateContact(index, { name: e.target.value })} />
              </WizardField>
              <WizardField label="Email" required>
                <input type="email" className={inputClass} value={row.email ?? ""} onChange={(e) => updateContact(index, { email: e.target.value })} />
              </WizardField>
              <WizardField label="Phone">
                <input className={inputClass} value={row.phone ?? ""} onChange={(e) => updateContact(index, { phone: e.target.value })} />
              </WizardField>
            </div>
          </div>
        ))}
        <button type="button" className="text-sm font-medium text-[#2563eb] hover:underline" onClick={addCollegeContact}>
          + Add college contact
        </button>
      </div>
    </div>
  );
}

function ModulesStep({
  config,
  planData,
  data,
  onChange,
}: {
  config: RegistrationWizardConfig;
  planData: Record<string, unknown>;
  data: Record<string, unknown>;
  onChange: (p: Record<string, unknown>) => void;
}) {
  const plan = config.plans.find((p) => p.code === planData.plan_code);
  const included = new Set(plan?.included_module_codes ?? []);
  const enabled = new Set((data.enabled_module_codes as string[]) ?? [...included]);
  const toggle = (code: string, on: boolean) => {
    const next = new Set(enabled);
    if (on) next.add(code);
    else next.delete(code);
    const addon_codes = [...next].filter((c) => !included.has(c));
    onChange({ enabled_module_codes: [...next], addon_module_codes: addon_codes });
  };
  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Configure modules</h2>
      <p className="mt-1 text-sm text-[#64748b]">
        Included modules are pre-selected from the {plan?.name ?? "chosen"} plan.
      </p>
      <ul className="mt-6 space-y-3">
        {config.modules.map((mod) => {
          const isIncluded = included.has(mod.code);
          const on = enabled.has(mod.code);
          return (
            <li key={mod.code} className="flex items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] px-4 py-3">
              <div>
                <p className="font-medium text-[#0f172a]">{mod.name}</p>
                <p className="text-xs text-[#64748b]">{mod.description}</p>
                <p className="mt-1">
                  <DotPill
                    label={isIncluded ? "Included" : "Add-on"}
                    tone={isIncluded ? "active" : "warning"}
                  />
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => toggle(mod.code, !on)}
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition-colors",
                  on ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
                )}
              >
                <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform", on ? "left-5" : "left-0.5")} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DataImportStep({
  data,
  onChange,
}: {
  data: Record<string, unknown>;
  onChange: (p: Record<string, unknown>) => void;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Data import (optional)</h2>
      <p className="mt-1 text-sm text-[#64748b]">Record planned imports now, or skip and continue to review.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <WizardField label="Students (CSV rows est.)">
          <input
            type="number"
            className={inputClass}
            value={(data.student_count as string) ?? ""}
            onChange={(e) => onChange({ student_count: e.target.value })}
          />
        </WizardField>
        <WizardField label="Staff (CSV rows est.)">
          <input
            type="number"
            className={inputClass}
            value={(data.staff_count as string) ?? ""}
            onChange={(e) => onChange({ staff_count: e.target.value })}
          />
        </WizardField>
        <div className="sm:col-span-2">
          <WizardField label="Import notes">
            <textarea className={cn(inputClass, "min-h-[80px] py-2")} value={(data.notes as string) ?? ""} onChange={(e) => onChange({ notes: e.target.value })} />
          </WizardField>
        </div>
        <WizardField label="Data file reference">
          <input className={inputClass} value={(data.file_name as string) ?? ""} onChange={(e) => onChange({ file_name: e.target.value })} placeholder="Optional — attach after go-live" />
        </WizardField>
      </div>
    </div>
  );
}

function ReviewStep({
  formData,
  config,
}: {
  formData: Record<string, Record<string, unknown>>;
  config: RegistrationWizardConfig;
}) {
  const inst = formData.institution ?? {};
  const plan = formData.plan ?? {};
  const modules = formData.modules ?? {};
  const domain = formData.domain_branding ?? {};
  const admin = formData.admin_account ?? {};
  const imp = formData.data_import ?? {};
  const planDef = config.plans.find((p) => p.code === plan.plan_code);
  const enabled = (modules.enabled_module_codes as string[]) ?? [];
  const addonCount = (modules.addon_module_codes as string[])?.length ?? 0;
  const rows: { label: string; value: string }[] = [
    { label: "College", value: String(inst.college_name ?? "—") },
    { label: "Code", value: String(inst.short_code ?? "—") },
    { label: "Plan", value: String(planDef?.name ?? plan.plan_code ?? "—") },
    { label: "Billing", value: String(plan.billing_interval ?? "—") },
    { label: "Modules", value: `${enabled.length} enabled, ${addonCount} add-on` },
    {
      label: "Domain",
      value: [
        domain.platform_subdomain ? String(domain.platform_subdomain) : null,
        domain.custom_domain ? `Custom: ${domain.custom_domain}` : null,
      ]
        .filter(Boolean)
        .join(" · ") || "—",
    },
    {
      label: "Branding",
      value:
        domain.primary_color || domain.logo_file_name
          ? [
              domain.primary_color ? `Primary ${domain.primary_color}` : null,
              domain.secondary_color ? `Secondary ${domain.secondary_color}` : null,
              domain.logo_file_name ? String(domain.logo_file_name) : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : "—",
    },
    {
      label: "Admins",
      value: (() => {
        const rows = (admin.college_admins as { full_name?: string; login_id?: string }[] | undefined) ?? [];
        if (rows.length) {
          return rows
            .map((r) => [r.full_name, r.login_id ? `ID ${r.login_id}` : null].filter(Boolean).join(" · "))
            .join("; ");
        }
        return admin.full_name ? `${admin.full_name} · ${admin.login_id ?? admin.email ?? "—"}` : "—";
      })(),
    },
    {
      label: "College code",
      value: String(admin.college_code ?? inst.short_code ?? "—"),
    },
    {
      label: "Data import",
      value: imp.student_count
        ? `${imp.student_count} students · ${imp.staff_count ?? 0} staff`
        : "Skipped",
    },
  ];
  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Review and provision</h2>
      <p className="mt-1 text-sm text-[#64748b]">Check everything before creating the tenant. Provisioning typically takes a few minutes.</p>
      <dl className="mt-6 divide-y divide-[#f1f5f9] rounded-xl border border-[#e2e8f0]">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-[#64748b]">{row.label}</dt>
            <dd className="text-right font-medium text-[#0f172a]">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-sm text-[#1e40af]">
        <p className="font-semibold">What happens next</p>
        <p className="mt-1">Tenant registry, database, modules, DNS check, and admin invitation run automatically. You can leave during provisioning.</p>
      </div>
    </div>
  );
}
