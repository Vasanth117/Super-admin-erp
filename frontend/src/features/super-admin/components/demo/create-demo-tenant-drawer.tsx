"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { RefreshCw, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useState } from "react";

import { createDemoTenant, fetchDemoCreateForm } from "@/features/super-admin/api/demo-page";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { demoCreateFormKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

const selectClass = cn(fieldClass, "appearance-none py-2 pr-9");

export function CreateDemoTenantDrawer({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (page: import("@/features/super-admin/types/platform-demo-page").DemoPage) => void;
}) {
  const formId = useId();
  const stableClose = useCallback(() => onClose(), [onClose]);

  const { data: form, isLoading: formLoading } = useQuery({
    queryKey: demoCreateFormKey(),
    queryFn: fetchDemoCreateForm,
    meta: { suppressErrorModal: true },
  });

  const [demoName, setDemoName] = useState("");
  const [linkedLeadId, setLinkedLeadId] = useState("");
  const [datasetKey, setDatasetKey] = useState("");
  const [moduleCodes, setModuleCodes] = useState<string[]>([]);
  const [expiryDays, setExpiryDays] = useState("14");
  const [resetNightly, setResetNightly] = useState(true);
  const [modulePicker, setModulePicker] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!form) return;
    setDemoName(form.default_demo_name);
    setDatasetKey(form.dataset_options[0]?.value ?? "university_3campus");
    setModuleCodes(form.default_module_codes);
    setExpiryDays(String(form.default_expiry_days));
    setResetNightly(form.default_reset_nightly);
    setLinkedLeadId(form.lead_options[0]?.value ?? "");
  }, [form]);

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
    mutationFn: createDemoTenant,
    onSuccess: (page) => {
      onCreated(page);
      onClose();
    },
  });

  const moduleLabelByCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const option of form?.module_options ?? []) {
      map.set(option.code, option.label);
    }
    return map;
  }, [form?.module_options]);

  const availableToAdd = (form?.module_options ?? []).filter((m) => !moduleCodes.includes(m.code));

  function removeModule(code: string) {
    setModuleCodes((prev) => prev.filter((c) => c !== code));
  }

  function addModule(code: string) {
    if (!code || moduleCodes.includes(code)) return;
    setModuleCodes((prev) => [...prev, code]);
    setModulePicker("");
  }

  function validate(): string | null {
    if (demoName.trim().length < 3) return "Demo name must be at least 3 characters.";
    if (!datasetKey) return "Select a sample dataset.";
    if (moduleCodes.length < 1) return "Select at least one module.";
    return null;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    mutation.mutate({
      demo_name: demoName.trim(),
      linked_lead_id: linkedLeadId || null,
      dataset_key: datasetKey,
      module_codes: moduleCodes,
      expires_after_days: Number.parseInt(expiryDays, 10) || 14,
      reset_nightly: resetNightly,
    });
  }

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
        aria-labelledby="create-demo-tenant-title"
        className="relative flex h-full w-full max-w-[440px] flex-col border-l border-[#e2e8f0] bg-white shadow-xl"
      >
        <CreateDemoDrawerHeader form={form} onClose={stableClose} />

        <form id={formId} className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {formLoading && !form ? (
              <p className="text-sm text-[#64748b]">Loading form…</p>
            ) : null}

            {form ? (
              <>
                <div className="flex gap-3 rounded-xl border border-[#ddd6fe] bg-[#f5f3ff] p-4">
                  <RefreshCw className="size-5 shrink-0 text-[#7c3aed]" aria-hidden />
                  <div className="text-sm">
                    <p className="font-semibold text-[#6d28d9]">{form.info_banner.title}</p>
                    <p className="mt-1 text-[#5b21b6]/90">{form.info_banner.body}</p>
                  </div>
                </div>

                <DrawerField label="Demo name" id="demo-name" required>
                  <Input
                    id="demo-name"
                    className={fieldClass}
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                  />
                </DrawerField>

                <DrawerField label="Linked lead" id="demo-lead">
                  <select
                    id="demo-lead"
                    className={selectClass}
                    value={linkedLeadId}
                    onChange={(e) => setLinkedLeadId(e.target.value)}
                  >
                    <option value="">None</option>
                    {form.lead_options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </DrawerField>

                <DrawerField label="Sample dataset" id="demo-dataset" required>
                  <select
                    id="demo-dataset"
                    className={selectClass}
                    value={datasetKey}
                    onChange={(e) => setDatasetKey(e.target.value)}
                  >
                    {form.dataset_options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </DrawerField>

                <DrawerField label="Modules" id="demo-modules" required>
                  <div className="min-h-[88px] rounded-lg border border-[#e2e8f0] bg-white p-2">
                    <div className="flex flex-wrap gap-2">
                      {moduleCodes.map((code) => (
                        <span
                          key={code}
                          className="inline-flex items-center gap-1 rounded-md bg-[#eff6ff] px-2 py-1 text-xs font-medium text-[#1d4ed8]"
                        >
                          {moduleLabelByCode.get(code) ?? code}
                          <button
                            type="button"
                            className="rounded p-0.5 hover:bg-[#dbeafe]"
                            aria-label={`Remove ${moduleLabelByCode.get(code) ?? code}`}
                            onClick={() => removeModule(code)}
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    {availableToAdd.length > 0 ? (
                      <select
                        id="demo-modules"
                        className="mt-2 h-9 w-full rounded-md border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-2 text-xs text-[#64748b]"
                        value={modulePicker}
                        onChange={(e) => addModule(e.target.value)}
                      >
                        <option value="">Add module…</option>
                        {availableToAdd.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : null}
                  </div>
                </DrawerField>

                <DrawerField label="Expires after" id="demo-expiry" required>
                  <select
                    id="demo-expiry"
                    className={selectClass}
                    value={expiryDays}
                    disabled={resetNightly}
                    onChange={(e) => setExpiryDays(e.target.value)}
                  >
                    {form.expiry_options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </DrawerField>

                <div className="flex items-center justify-between rounded-lg border border-[#f1f5f9] px-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-[#0f172a]">Reset data nightly</p>
                    <p className="text-xs text-[#64748b]">Clears transactional demo data every night</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={resetNightly}
                    aria-label="Reset data nightly"
                    onClick={() => setResetNightly((v) => !v)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 p-0 shadow-none transition-colors",
                      "appearance-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/35 focus-visible:ring-offset-2",
                      resetNightly ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-out",
                        resetNightly ? "left-5" : "left-0.5",
                      )}
                    />
                  </button>
                </div>
              </>
            ) : null}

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
            <Button
              type="submit"
              className={cn("h-10 flex-1", helpdeskPrimaryButtonClass)}
              disabled={mutation.isPending || formLoading}
            >
              {mutation.isPending ? "Creating…" : "Create demo tenant"}
            </Button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function CreateDemoDrawerHeader({
  form,
  onClose,
}: {
  form: import("@/features/super-admin/types/platform-demo-page").DemoCreateForm | undefined;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between border-b border-[#f1f5f9] px-5 py-4">
      <div>
        <h2 id="create-demo-tenant-title" className="text-lg font-semibold text-[#0f172a]">
          {form?.drawer_title ?? "Create demo tenant"}
        </h2>
        <p className="mt-0.5 text-xs text-[#64748b]">
          {form?.drawer_subtitle ?? "Created in the DEMO environment only"}
        </p>
      </div>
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