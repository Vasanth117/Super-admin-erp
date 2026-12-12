"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { scheduleMaintenance } from "@/features/super-admin/api/incidents-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

const selectClass = cn(fieldClass, "appearance-none py-2 pr-9");

const DEFAULT_COLLEGE_MESSAGE =
  "The ERP will be read-only for scheduled upgrades. Fee payments will queue and process after maintenance.";

function toIsoFromLocal(local: string): string {
  if (!local) return "";
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

type NotifyKey = "email" | "in_app" | "sms";

const NOTIFY_OPTIONS: { key: NotifyKey; label: string }[] = [
  { key: "email", label: "Email" },
  { key: "in_app", label: "In-app banner" },
  { key: "sms", label: "SMS" },
];

export function ScheduleMaintenanceDrawer({
  onClose,
  onScheduled,
}: {
  onClose: () => void;
  onScheduled?: () => void;
}) {
  const formId = useId();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [startLocal, setStartLocal] = useState("");
  const [endLocal, setEndLocal] = useState("");
  const [impact, setImpact] = useState("read_only");
  const [tenantScope, setTenantScope] = useState("all");
  const [message, setMessage] = useState(DEFAULT_COLLEGE_MESSAGE);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifySms, setNotifySms] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const stableClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") stableClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stableClose]);

  const mutation = useMutation({
    mutationFn: scheduleMaintenance,
    onSuccess: (row) => {
      void queryClient.invalidateQueries({ queryKey: ["super-admin", "incidents-page"] });
      toast.success(`Maintenance scheduled: ${row.title}`);
      onScheduled?.();
      onClose();
    },
  });

  function validate(): string | null {
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      return "Title must be at least 3 characters.";
    }
    if (!startLocal || !endLocal) {
      return "Start and end times are required.";
    }
    const start = new Date(startLocal);
    const end = new Date(endLocal);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return "Enter valid start and end times.";
    }
    if (end <= start) {
      return "End time must be after start time.";
    }
    return null;
  }

  function submitForm(event: React.FormEvent) {
    event.preventDefault();
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    mutation.mutate({
      title: title.trim(),
      starts_at: toIsoFromLocal(startLocal),
      ends_at: toIsoFromLocal(endLocal),
      timezone_label: "IST",
      impact,
      tenant_scope: tenantScope,
      college_message: message.trim(),
      notify_email: notifyEmail,
      notify_in_app: notifyInApp,
      notify_sms: notifySms,
    });
  }

  const notifyState: Record<NotifyKey, { value: boolean; set: (v: boolean) => void }> = {
    email: { value: notifyEmail, set: setNotifyEmail },
    in_app: { value: notifyInApp, set: setNotifyInApp },
    sms: { value: notifySms, set: setNotifySms },
  };

  const displayError =
    validationError ?? (mutation.isError ? (mutation.error as Error).message : null);

  return (
    <div className="fixed inset-0 z-[200] flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/40"
        aria-label="Close"
        onClick={stableClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-maintenance-title"
        className="relative flex h-full w-full max-w-[440px] flex-col border-l border-[#e2e8f0] bg-white shadow-xl"
      >
        <DrawerHeader onClose={stableClose} />

        <form id={formId} className="flex min-h-0 flex-1 flex-col" onSubmit={submitForm}>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            <DrawerField label="Title" id="maint-title" required>
              <Input
                id="maint-title"
                className={fieldClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Database engine upgrade"
                required
                minLength={3}
                autoFocus
              />
            </DrawerField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DrawerField label="Start" id="maint-start" required>
                <Input
                  id="maint-start"
                  type="datetime-local"
                  className={fieldClass}
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  required
                />
              </DrawerField>
              <DrawerField label="End" id="maint-end" required>
                <Input
                  id="maint-end"
                  type="datetime-local"
                  className={fieldClass}
                  value={endLocal}
                  onChange={(e) => setEndLocal(e.target.value)}
                  required
                />
              </DrawerField>
            </div>

            <DrawerField label="Impact" id="maint-impact">
              <select
                id="maint-impact"
                className={selectClass}
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
              >
                <option value="read_only">Read-only mode</option>
                <option value="partial">Partial outage</option>
                <option value="full">Full outage</option>
              </select>
            </DrawerField>

            <DrawerField label="Affected tenants" id="maint-tenants">
              <select
                id="maint-tenants"
                className={selectClass}
                value={tenantScope}
                onChange={(e) => setTenantScope(e.target.value)}
              >
                <option value="all">All tenants</option>
              </select>
            </DrawerField>

            <DrawerField label="Message to colleagues" id="maint-message">
              <textarea
                id="maint-message"
                rows={4}
                className={cn(fieldClass, "min-h-[100px] resize-y py-2 leading-relaxed")}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2000}
              />
            </DrawerField>

            <div>
              <p className="text-sm font-medium text-[#2563eb]">Notify</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {NOTIFY_OPTIONS.map(({ key, label }) => {
                  const { value, set } = notifyState[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      role="checkbox"
                      aria-checked={value}
                      onClick={() => set(!value)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                        value
                          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
                          : "border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#cbd5e1]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-4 shrink-0 items-center justify-center rounded border",
                          value
                            ? "border-[#2563eb] bg-[#2563eb] text-white"
                            : "border-[#cbd5e1] bg-white",
                        )}
                        aria-hidden
                      >
                        {value ? <Check className="size-3" strokeWidth={3} /> : null}
                      </span>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {displayError ? (
              <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#991b1b]">
                {displayError}
              </p>
            ) : null}
          </div>

          <div className="flex gap-2 border-t border-[#f1f5f9] px-5 py-4">
            <Button type="button" variant="outline" className="h-10 flex-1" onClick={stableClose}>
              Cancel
            </Button>
            <Button type="submit" className="h-10 flex-1 bg-[#2563eb] hover:bg-[#1d4ed8]" disabled={mutation.isPending}>
              {mutation.isPending ? "Scheduling…" : "Schedule"}
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function DrawerHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
      <h2 id="schedule-maintenance-title" className="text-lg font-semibold text-[#0f172a]">
        Schedule maintenance
      </h2>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 hover:bg-[#f8fafc]"
        aria-label="Close"
      >
        <X className="size-5 text-[#64748b]" />
      </button>
    </div>
  );
}

function DrawerField({
  label,
  id,
  required,
  children,
}: {
  label: string;
  id: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-xs font-medium text-[#64748b]">
        {label}
        {required ? <span className="text-[#ef4444]"> *</span> : null}
      </Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}