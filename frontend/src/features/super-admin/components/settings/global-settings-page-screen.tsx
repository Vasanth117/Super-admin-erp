"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { fetchGlobalSettingsPage, saveGlobalSettings } from "@/features/super-admin/api/global-settings-page";
import { GlobalSettingsPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { GlobalSettingsSidebar } from "@/features/super-admin/components/settings/global-settings-sidebar";
import {
  EnvLabelColour,
  SettingsLabel,
  SettingsSectionCard,
  SettingsToggle,
  settingsFieldClass,
  settingsSelectClass,
  settingsTextareaClass,
} from "@/features/super-admin/components/settings/global-settings-ui";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { globalSettingsPageKey } from "@/features/super-admin/query-keys";
import type { GlobalSettingsSaveRequest } from "@/features/super-admin/types/platform-global-settings-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GlobalSettingsPageScreen() {
  const searchParams = useSearchParams();
  const section = searchParams.get("section") ?? "organisation";
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: globalSettingsPageKey(section),
    queryFn: () => fetchGlobalSettingsPage(section),
    meta: { suppressErrorModal: true },
  });

  const [draft, setDraft] = useState<GlobalSettingsSaveRequest>({});

  useEffect(() => {
    if (!data) return;
    const next: GlobalSettingsSaveRequest = {};
    const org = data.organisation;
    if (org) {
      next.company_legal_name = org.company_legal_name;
      next.support_email = org.support_email;
      next.gstin = org.gstin;
      next.registered_address = org.registered_address;
    }
    const tax = data.tax_invoicing;
    if (tax) {
      next.invoice_prefix = tax.invoice_prefix;
      next.default_payment_terms = tax.default_payment_terms;
      next.gst_rate_percent = tax.gst_rate_percent;
      next.send_invoice_copy_to_finance = tax.send_invoice_copy_to_finance;
    }
    if (data.security) {
      next.require_mfa_platform_admins = data.security.require_mfa_platform_admins;
      next.session_timeout_minutes = data.security.session_timeout_minutes;
    }
    if (data.email_sms) {
      next.email_sender_name = data.email_sms.email_sender_name;
      next.email_sender_address = data.email_sms.email_sender_address;
      next.sms_sender_id = data.email_sms.sms_sender_id;
    }
    if (data.data_retention) {
      next.audit_log_retention_days = data.data_retention.audit_log_retention_days;
      next.tenant_data_retention_days = data.data_retention.tenant_data_retention_days;
    }
    setDraft(next);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => saveGlobalSettings(draft, section === "organisation" ? undefined : section),
    onSuccess: (page) => {
      queryClient.setQueryData(globalSettingsPageKey(section), page);
      toast.success("Settings saved");
    },
  });

  const activeSection = data?.active_section ?? section;

  const canSave = data?.can_manage ?? false;

  if (isLoading && !data) return <GlobalSettingsPageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Global settings</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Global settings"}
        actions={
          canSave ? (
            <Button
              type="button"
              className={helpdeskPrimaryButtonClass}
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <GlobalSettingsSidebar items={data?.nav_items ?? []} />

        <div className="min-w-0 flex-1 space-y-5">
          {activeSection === "organisation" && data?.organisation ? (
            <>
              <SettingsSectionCard title={data.organisation.title}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <SettingsLabel htmlFor="gs-company" required>
                      Company legal name
                    </SettingsLabel>
                    <input
                      id="gs-company"
                      className={cn(settingsFieldClass, "mt-1.5")}
                      value={draft.company_legal_name ?? ""}
                      disabled={!canSave}
                      onChange={(e) => setDraft((d) => ({ ...d, company_legal_name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <SettingsLabel htmlFor="gs-support" required>
                      Support email
                    </SettingsLabel>
                    <input
                      id="gs-support"
                      className={cn(settingsFieldClass, "mt-1.5")}
                      value={draft.support_email ?? ""}
                      disabled={!canSave}
                      onChange={(e) => setDraft((d) => ({ ...d, support_email: e.target.value }))}
                    />
                  </div>
                  <div>
                    <SettingsLabel htmlFor="gs-gstin" required>
                      GSTIN
                    </SettingsLabel>
                    <input
                      id="gs-gstin"
                      className={cn(settingsFieldClass, "mt-1.5")}
                      value={draft.gstin ?? ""}
                      disabled={!canSave}
                      onChange={(e) => setDraft((d) => ({ ...d, gstin: e.target.value }))}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <SettingsLabel htmlFor="gs-address">Registered address</SettingsLabel>
                    <textarea
                      id="gs-address"
                      className={cn(settingsTextareaClass, "mt-1.5")}
                      value={draft.registered_address ?? ""}
                      disabled={!canSave}
                      onChange={(e) => setDraft((d) => ({ ...d, registered_address: e.target.value }))}
                    />
                  </div>
                </div>
              </SettingsSectionCard>

              {data.tax_invoicing ? (
                <SettingsSectionCard title={data.tax_invoicing.title}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <SettingsLabel htmlFor="gs-inv-prefix">Invoice prefix</SettingsLabel>
                      <input
                        id="gs-inv-prefix"
                        className={cn(settingsFieldClass, "mt-1.5")}
                        value={draft.invoice_prefix ?? ""}
                        disabled={!canSave}
                        onChange={(e) => setDraft((d) => ({ ...d, invoice_prefix: e.target.value }))}
                      />
                    </div>
                    <div>
                      <SettingsLabel htmlFor="gs-terms">Default payment terms</SettingsLabel>
                      <select
                        id="gs-terms"
                        className={cn(settingsSelectClass, "mt-1.5")}
                        value={draft.default_payment_terms ?? "net_15"}
                        disabled={!canSave}
                        onChange={(e) => setDraft((d) => ({ ...d, default_payment_terms: e.target.value }))}
                      >
                        {data.tax_invoicing.payment_term_options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <SettingsLabel htmlFor="gs-gst">GST rate</SettingsLabel>
                      <select
                        id="gs-gst"
                        className={cn(settingsSelectClass, "mt-1.5")}
                        value={String(draft.gst_rate_percent ?? 18)}
                        disabled={!canSave}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, gst_rate_percent: Number.parseInt(e.target.value, 10) }))
                        }
                      >
                        {data.tax_invoicing.gst_rate_options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end justify-between rounded-lg border border-[#f1f5f9] px-3 py-3 sm:col-span-2">
                      <p className="text-sm font-medium text-[#0f172a]">Send invoice copy to finance</p>
                      <SettingsToggle
                        label="Send invoice copy to finance"
                        checked={Boolean(draft.send_invoice_copy_to_finance)}
                        disabled={!canSave}
                        onChange={(v) => setDraft((d) => ({ ...d, send_invoice_copy_to_finance: v }))}
                      />
                    </div>
                  </div>
                </SettingsSectionCard>
              ) : null}

              {data.environments ? (
                <SettingsSectionCard title={data.environments.title}>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="border-b border-[#f1f5f9] text-xs font-medium text-[#64748b]">
                        <tr>
                          {data.environments.table_headers.map((h) => (
                            <th key={h} className="px-2 py-2 first:pl-0">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.environments.rows.map((row) => (
                          <tr key={row.environment_key} className="border-b border-[#f8fafc]">
                            <td className="py-3 pr-4">
                              <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                                {row.environment_label}
                              </span>
                            </td>
                            <td className="py-3 pr-4 font-mono text-xs text-[#64748b]">{row.url}</td>
                            <td className="py-3 pr-4">
                              <EnvLabelColour tone={row.label_colour_tone} label={row.label_colour} />
                            </td>
                            <td className="py-3 text-[#0f172a]">{row.tenant_count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SettingsSectionCard>
              ) : null}
            </>
          ) : null}

          {activeSection === "security" && data?.security ? (
            <SettingsSectionCard title={data.security.title}>
              <div className="flex items-center justify-between rounded-lg border border-[#f1f5f9] px-3 py-3">
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">Require MFA for platform admins</p>
                  <p className="text-xs text-[#64748b]">Applies to privileged operator roles</p>
                </div>
                <SettingsToggle
                  label="Require MFA"
                  checked={Boolean(draft.require_mfa_platform_admins)}
                  disabled={!canSave}
                  onChange={(v) => setDraft((d) => ({ ...d, require_mfa_platform_admins: v }))}
                />
              </div>
              <div>
                <SettingsLabel htmlFor="gs-session">Session timeout (minutes)</SettingsLabel>
                <input
                  id="gs-session"
                  type="number"
                  min={5}
                  max={1440}
                  className={cn(settingsFieldClass, "mt-1.5 max-w-xs")}
                  value={draft.session_timeout_minutes ?? 30}
                  disabled={!canSave}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, session_timeout_minutes: Number.parseInt(e.target.value, 10) || 30 }))
                  }
                />
              </div>
            </SettingsSectionCard>
          ) : null}

          {activeSection === "email_sms" && data?.email_sms ? (
            <SettingsSectionCard title={data.email_sms.title}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <SettingsLabel htmlFor="gs-email-name">Sender name</SettingsLabel>
                  <input
                    id="gs-email-name"
                    className={cn(settingsFieldClass, "mt-1.5")}
                    value={draft.email_sender_name ?? ""}
                    disabled={!canSave}
                    onChange={(e) => setDraft((d) => ({ ...d, email_sender_name: e.target.value }))}
                  />
                </div>
                <div>
                  <SettingsLabel htmlFor="gs-email-addr">Sender address</SettingsLabel>
                  <input
                    id="gs-email-addr"
                    className={cn(settingsFieldClass, "mt-1.5")}
                    value={draft.email_sender_address ?? ""}
                    disabled={!canSave}
                    onChange={(e) => setDraft((d) => ({ ...d, email_sender_address: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <SettingsLabel htmlFor="gs-sms">SMS sender ID</SettingsLabel>
                  <input
                    id="gs-sms"
                    className={cn(settingsFieldClass, "mt-1.5 max-w-sm")}
                    value={draft.sms_sender_id ?? ""}
                    disabled={!canSave}
                    onChange={(e) => setDraft((d) => ({ ...d, sms_sender_id: e.target.value }))}
                  />
                </div>
              </div>
            </SettingsSectionCard>
          ) : null}

          {activeSection === "tax_invoicing" && data?.tax_invoicing ? (
            <SettingsSectionCard title={data.tax_invoicing.title}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <SettingsLabel htmlFor="gs-inv-prefix-2">Invoice prefix</SettingsLabel>
                  <input
                    id="gs-inv-prefix-2"
                    className={cn(settingsFieldClass, "mt-1.5")}
                    value={draft.invoice_prefix ?? ""}
                    disabled={!canSave}
                    onChange={(e) => setDraft((d) => ({ ...d, invoice_prefix: e.target.value }))}
                  />
                </div>
                <div>
                  <SettingsLabel htmlFor="gs-terms-2">Default payment terms</SettingsLabel>
                  <select
                    id="gs-terms-2"
                    className={cn(settingsSelectClass, "mt-1.5")}
                    value={draft.default_payment_terms ?? "net_15"}
                    disabled={!canSave}
                    onChange={(e) => setDraft((d) => ({ ...d, default_payment_terms: e.target.value }))}
                  >
                    {data.tax_invoicing.payment_term_options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <SettingsLabel htmlFor="gs-gst-2">GST rate</SettingsLabel>
                  <select
                    id="gs-gst-2"
                    className={cn(settingsSelectClass, "mt-1.5")}
                    value={String(draft.gst_rate_percent ?? 18)}
                    disabled={!canSave}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, gst_rate_percent: Number.parseInt(e.target.value, 10) }))
                    }
                  >
                    {data.tax_invoicing.gst_rate_options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end justify-between rounded-lg border border-[#f1f5f9] px-3 py-3 sm:col-span-2">
                  <p className="text-sm font-medium text-[#0f172a]">Send invoice copy to finance</p>
                  <SettingsToggle
                    label="Send invoice copy to finance"
                    checked={Boolean(draft.send_invoice_copy_to_finance)}
                    disabled={!canSave}
                    onChange={(v) => setDraft((d) => ({ ...d, send_invoice_copy_to_finance: v }))}
                  />
                </div>
              </div>
            </SettingsSectionCard>
          ) : null}

          {activeSection === "data_retention" && data?.data_retention ? (
            <SettingsSectionCard title={data.data_retention.title}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <SettingsLabel htmlFor="gs-audit-ret">Audit log retention (days)</SettingsLabel>
                  <input
                    id="gs-audit-ret"
                    type="number"
                    className={cn(settingsFieldClass, "mt-1.5")}
                    value={draft.audit_log_retention_days ?? 365}
                    disabled={!canSave}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        audit_log_retention_days: Number.parseInt(e.target.value, 10) || 365,
                      }))
                    }
                  />
                </div>
                <div>
                  <SettingsLabel htmlFor="gs-tenant-ret">Tenant data retention (days)</SettingsLabel>
                  <input
                    id="gs-tenant-ret"
                    type="number"
                    className={cn(settingsFieldClass, "mt-1.5")}
                    value={draft.tenant_data_retention_days ?? 90}
                    disabled={!canSave}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        tenant_data_retention_days: Number.parseInt(e.target.value, 10) || 90,
                      }))
                    }
                  />
                </div>
              </div>
            </SettingsSectionCard>
          ) : null}

          {activeSection === "environments" && data?.environments ? (
            <SettingsSectionCard title={data.environments.title}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-[#f1f5f9] text-xs font-medium text-[#64748b]">
                    <tr>
                      {data.environments.table_headers.map((h) => (
                        <th key={h} className="px-2 py-2 first:pl-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.environments.rows.map((row) => (
                      <tr key={row.environment_key} className="border-b border-[#f8fafc]">
                        <td className="py-3 pr-4">
                          <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                            {row.environment_label}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[#64748b]">{row.url}</td>
                        <td className="py-3 pr-4">
                          <EnvLabelColour tone={row.label_colour_tone} label={row.label_colour} />
                        </td>
                        <td className="py-3 text-[#0f172a]">{row.tenant_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SettingsSectionCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}