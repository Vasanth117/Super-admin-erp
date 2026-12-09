"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Calendar, Check, MapPin, UserRound, Users } from "lucide-react";
import { useState } from "react";

import { addCrmLeadNote, convertCrmLead, fetchCrmLeadDetailPage } from "@/features/super-admin/api/crm-page";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { avatarColorForKey, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACTIVITY_DOT: Record<string, string> = {
  active: "bg-[#2563eb]",
  demo: "bg-[#22c55e]",
  proposal: "bg-[#2563eb]",
  muted: "bg-[#94a3b8]",
};

type Props = { leadId: string };

export function CrmLeadDetailScreen({ leadId }: Props) {
  const queryClient = useQueryClient();
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [convertOpen, setConvertOpen] = useState(false);
  const [tenantCode, setTenantCode] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.crmLeadDetail(leadId),
    queryFn: () => fetchCrmLeadDetailPage(leadId),
  });

  const noteMutation = useMutation({
    mutationFn: () => addCrmLeadNote(leadId, noteText.trim()),
    onSuccess: async () => {
      setNoteText("");
      setNoteOpen(false);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.crmLeadDetail(leadId) });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not add note"),
  });

  const convertMutation = useMutation({
    mutationFn: () => convertCrmLead(leadId, { tenant_code: tenantCode.trim() }),
    onSuccess: async () => {
      setConvertOpen(false);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.crmLeadDetail(leadId) });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "crm-page"] });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not convert lead"),
  });

  if (isLoading && !data) {
    return <Shimmer className="h-[520px] w-full rounded-xl" />;
  }

  if (isError || !data) {
    return (
      <div className="space-y-3">
        <Link href="/crm" className="text-sm font-medium text-[#2563eb]">
          ← Leads &amp; CRM
        </Link>
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Lead not found."}
        </p>
        <Button variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const avatarBg = avatarColorForKey(data.lead_id);
  const converted = Boolean(data.converted_tenant_id);

  return (
    <div className="min-w-0 space-y-5">
      <Link href="/crm" className="inline-block text-sm font-medium text-[#2563eb] hover:underline">
        ← Leads &amp; CRM
      </Link>

      <div className={cn(saShell.card, "p-5")}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4">
            <span
              className="flex size-14 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-white"
              style={{ backgroundColor: avatarBg }}
            >
              {data.avatar_initials}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#0f172a]">{data.college_name}</h1>
                <DotPill label={data.stage_label} tone={data.stage_tone} />
                {data.plan_label ? <DotPill label={data.plan_label} tone={data.plan_tone ?? "default"} variant="plan" /> : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#64748b]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" />
                  {data.location_display}
                </span>
                {data.scale_display !== "—" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-4" />
                    {data.scale_display}
                  </span>
                ) : null}
                {data.owner_name ? (
                  <span className="inline-flex items-center gap-1.5">
                    <UserRound className="size-4" />
                    Owner: {data.owner_name}
                  </span>
                ) : null}
                {data.expected_close_display ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-4" />
                    Expected close {data.expected_close_display}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#e2e8f0] px-4 text-sm font-medium text-[#334155]" disabled>
              Log call
            </button>
            <button type="button" className="h-10 rounded-lg border border-[#e2e8f0] px-4 text-sm font-medium text-[#334155]" disabled>
              Email
            </button>
            {converted ? (
              <Link
                href={`/tenants/${encodeURIComponent(data.converted_tenant_id!)}`}
                className="inline-flex h-10 items-center rounded-lg bg-[#16a34a] px-4 text-sm font-semibold text-white"
              >
                View college
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setTenantCode(data.college_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32));
                  setConvertOpen(true);
                }}
                className="h-10 rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
              >
                Convert to college
              </button>
            )}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#f1f5f9] pt-5 lg:grid-cols-4">
          {data.metrics.map((m) => (
            <div key={m.label}>
              <p className="text-xs font-medium text-[#94a3b8]">{m.label}</p>
              <p className="mt-1 text-lg font-semibold text-[#0f172a]">{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className={cn(saShell.card, "p-5")}>
            <h2 className="text-sm font-semibold text-[#0f172a]">Deal stage</h2>
            <DealStepper steps={data.deal_steps} />
          </section>

          <section className={cn(saShell.card, "p-5")}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0f172a]">Activity</h2>
              <button type="button" onClick={() => setNoteOpen(true)} className="text-sm font-semibold text-[#2563eb]">
                Add note
              </button>
            </div>
            {noteOpen ? (
              <div className="mb-4 space-y-2 rounded-lg border border-[#e2e8f0] p-3">
                <textarea
                  className="min-h-[80px] w-full rounded-lg border border-[#e2e8f0] p-2 text-sm"
                  placeholder="Note summary…"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!noteText.trim() || noteMutation.isPending}
                    onClick={() => noteMutation.mutate()}
                    className="h-8 rounded-lg bg-[#2563eb] px-3 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button type="button" onClick={() => setNoteOpen(false)} className="h-8 px-3 text-xs text-[#64748b]">
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
            <ul className="space-y-4">
              {data.activities.length === 0 ? (
                <p className="text-sm text-[#94a3b8]">No activity yet.</p>
              ) : (
                data.activities.map((act) => (
                  <li key={act.id} className="flex gap-3">
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", ACTIVITY_DOT[act.tone] ?? ACTIVITY_DOT.muted)} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#0f172a]">
                        {act.title}{" "}
                        <span className="font-normal text-[#94a3b8]">({act.occurred_at_display})</span>
                      </p>
                      {act.detail ? <p className="mt-0.5 text-sm text-[#64748b]">{act.detail}</p> : null}
                      {act.tag_label ? (
                        <span className="mt-2 inline-block rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-medium text-[#64748b]">
                          {act.tag_label}
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>

        <div className="space-y-5">
          <section className={cn(saShell.card, "p-5")}>
            <h2 className="text-sm font-semibold text-[#0f172a]">Contacts</h2>
            <ul className="mt-3 space-y-3">
              {data.contacts.map((c) => (
                <li key={c.contact_id} className="flex items-start gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                    style={{ backgroundColor: avatarColorForKey(c.contact_id) }}
                  >
                    {c.avatar_initials}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#0f172a]">{c.name}</p>
                    <p className="text-xs text-[#64748b]">{c.role_label}</p>
                    {c.badge_label ? (
                      <span className="mt-1 inline-block rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-medium text-[#2563eb]">
                        {c.badge_label}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className={cn(saShell.card, "p-5")}>
            <h2 className="text-sm font-semibold text-[#0f172a]">Next tasks</h2>
            <ul className="mt-3 space-y-3">
              {data.tasks.length === 0 ? (
                <p className="text-sm text-[#94a3b8]">No tasks scheduled.</p>
              ) : (
                data.tasks.map((t) => (
                  <li key={t.task_id} className="flex gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                        t.completed ? "border-[#22c55e] bg-[#22c55e] text-white" : "border-[#cbd5e1]",
                      )}
                    >
                      {t.completed ? <Check className="size-3" /> : null}
                    </span>
                    <div>
                      <p className={cn("text-sm text-[#0f172a]", t.completed && "text-[#94a3b8] line-through")}>{t.title}</p>
                      <p className="text-xs text-[#64748b]">
                        {t.due_display}
                        {t.assignee_name ? ` · ${t.assignee_name}` : ""}
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </div>

      {actionError ? <p className="text-sm text-[#dc2626]">{actionError}</p> : null}

      {convertOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-[#0f172a]/45" onClick={() => setConvertOpen(false)} aria-label="Close" />
          <div className="relative w-full max-w-md rounded-2xl border bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-[#0f172a]">Convert to college</h3>
            <p className="mt-1 text-sm text-[#64748b]">Creates a tenant from this lead. Choose a unique tenant code.</p>
            <label className="mt-4 block text-sm font-medium text-[#334155]">
              Tenant code
              <input
                className="mt-1 h-10 w-full rounded-lg border border-[#e2e8f0] px-3"
                value={tenantCode}
                onChange={(e) => setTenantCode(e.target.value)}
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConvertOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={!tenantCode.trim() || convertMutation.isPending}
                onClick={() => convertMutation.mutate()}
              >
                {convertMutation.isPending ? "Converting…" : "Convert"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function DealStepper({ steps }: { steps: { label: string; sequence: number; state: string }[] }) {
  return (
    <ol className="mt-6 flex flex-wrap items-center gap-2">
      {steps.map((step, idx) => {
        const complete = step.state === "complete";
        const current = step.state === "current";
        return (
          <li key={step.sequence} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-xs font-semibold",
                complete || current ? "bg-[#2563eb] text-white" : "border border-[#e2e8f0] bg-white text-[#94a3b8]",
              )}
            >
              {complete ? <Check className="size-4" /> : step.sequence}
            </span>
            <span className={cn("text-xs font-medium", current ? "text-[#0f172a]" : "text-[#64748b]")}>{step.label}</span>
            {idx < steps.length - 1 ? <span className="mx-1 hidden h-px w-6 bg-[#e2e8f0] sm:block" /> : null}
          </li>
        );
      })}
    </ol>
  );
}