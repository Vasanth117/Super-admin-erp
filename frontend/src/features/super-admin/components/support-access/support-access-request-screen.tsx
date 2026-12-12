"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  fetchSupportAccessRequestForm,
  submitSupportAccessRequest,
} from "@/features/super-admin/api/support-access-page";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
  helpdeskTextareaClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { FormPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { supportAccessRequestFormKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SupportAccessRequestScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tenantFromUrl = searchParams.get("tenant_id") ?? "";
  const queryClient = useQueryClient();

  const {
    data: form,
    isLoading,
    isError: formError,
    error: formLoadError,
    refetch: refetchForm,
  } = useQuery({
    queryKey: supportAccessRequestFormKey(),
    queryFn: fetchSupportAccessRequestForm,
    meta: { suppressErrorModal: true },
  });

  const [tenantId, setTenantId] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [accessMode, setAccessMode] = useState<"read_only" | "read_write">("read_only");
  const [modules, setModules] = useState<string[]>(["finance_fees"]);
  const [duration, setDuration] = useState(240);
  const [justification, setJustification] = useState("");

  useEffect(() => {
    if (!form) return;
    const initialTenant = tenantFromUrl || form.colleges[0]?.value || "";
    setTenantId(initialTenant);
  }, [form, tenantFromUrl]);

  const tickets = useMemo(
    () => (tenantId && form?.tickets_by_tenant[tenantId]) || [],
    [form, tenantId],
  );

  useEffect(() => {
    if (tickets[0]) setTicketId(tickets[0].value);
    else setTicketId("");
  }, [tickets]);

  const mutation = useMutation({
    mutationFn: submitSupportAccessRequest,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "support-access-page"] });
      router.push("/support-access?tab=pending");
    },
  });

  function toggleModule(key: string) {
    setModules((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  if (isLoading && !form) {
    return <FormPageSkeleton ariaLabel="Loading support access request" sections={3} withBackLink />;
  }

  if (formError && !form) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Request support access</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {formLoadError instanceof Error ? formLoadError.message : "Could not load the form."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetchForm()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <Link
        href="/support-access"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748b] hover:text-[#334155]"
      >
        <ArrowLeft className="size-4" />
        Support access
      </Link>
      <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#0f172a]">Request support access</h1>

      <div className="grid gap-5 lg:grid-cols-3">
        <form
          className="space-y-4 rounded-xl border border-[#e2e8f0] bg-white p-5 lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!tenantId || modules.length < 1 || justification.trim().length < 10) return;
            if (tickets.length > 0 && !ticketId) return;
            mutation.mutate({
              tenant_id: tenantId,
              ticket_id: ticketId || null,
              access_mode: accessMode,
              module_keys: modules,
              duration_minutes: duration,
              justification: justification.trim(),
            });
          }}
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">College *</label>
            <select
              className={helpdeskFieldClass}
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              required
            >
              {(form?.colleges ?? []).map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Linked ticket *</label>
            <select
              className={helpdeskFieldClass}
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              required={tickets.length > 0}
            >
              {tickets.length > 0 ? null : <option value="">No open tickets</option>}
              {tickets.length > 0 ? <option value="">Select ticket</option> : null}
              {tickets.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-[#64748b]">Access level *</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["read_only", "Read-only"],
                  ["read_write", "Read & write (needs consent)"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAccessMode(value)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium",
                    accessMode === value
                      ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
                      : "border-[#e2e8f0] text-[#334155]",
                  )}
                >
                  <span
                    className={cn(
                      "size-2.5 rounded-full border-2",
                      accessMode === value ? "border-[#2563eb] bg-[#2563eb]" : "border-[#cbd5e1]",
                    )}
                  />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-[#64748b]">Modules in scope *</p>
            <div className="flex flex-wrap gap-2">
              {(form?.modules ?? []).map((m) => {
                const on = modules.includes(m.key);
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => toggleModule(m.key)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                      on ? "bg-[#eff6ff] text-[#2563eb]" : "bg-[#f1f5f9] text-[#64748b]",
                    )}
                  >
                    {m.label}
                    {on ? <X className="size-3" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Duration *</label>
            <select
              className={helpdeskFieldClass}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            >
              {(form?.duration_options ?? []).map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Starts</label>
            <input className={helpdeskFieldClass} disabled value="Immediately after approval" readOnly />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Justification *</label>
            <textarea
              className={helpdeskTextareaClass}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              minLength={10}
              required
            />
          </div>
          {mutation.isError ? (
            <p className="text-sm text-[#b91c1c]">
              {mutation.error instanceof Error ? mutation.error.message : "Could not submit request."}
            </p>
          ) : null}
          <div className="flex justify-end gap-3 border-t border-[#f1f5f9] pt-4">
            <Link
              href="/support-access"
              className={`inline-flex items-center justify-center rounded-md border ${helpdeskOutlineButtonClass}`}
            >
              Cancel
            </Link>
            <Button type="submit" className={helpdeskPrimaryButtonClass} disabled={mutation.isPending}>
              Submit for approval
            </Button>
          </div>
        </form>

        <aside className="rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">Safeguards</h2>
          <ul className="mt-4 space-y-4">
            {(form?.safeguards ?? []).map((s) => (
              <li key={s.title} className="flex gap-3">
                <span className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-[#cbd5e1]" />
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{s.title}</p>
                  <p className="text-xs text-[#64748b]">{s.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}