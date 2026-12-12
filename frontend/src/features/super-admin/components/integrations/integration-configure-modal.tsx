"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  fetchIntegrationEditor,
  saveIntegrationEditor,
  testIntegrationConnection,
} from "@/features/super-admin/api/integrations-page";
import { IntegrationCardIcon } from "@/features/super-admin/components/integrations/integration-card-icon";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { integrationEditorKey } from "@/features/super-admin/query-keys";
import type { IntegrationEditorField } from "@/features/super-admin/types/platform-integrations-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const inputClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm focus-visible:border-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/20";

function fieldsToDraft(fields: IntegrationEditorField[]) {
  return Object.fromEntries(fields.map((f) => [f.key, f.value]));
}

function looksMasked(value: string) {
  return value.includes("•") || value.includes("…");
}

function validateBeforeSave(
  fields: IntegrationEditorField[],
  draft: Record<string, string>,
  secrets: Record<string, string>,
  isConnect: boolean,
): string | null {
  if (!isConnect) return null;
  for (const field of fields) {
    if (!field.required) continue;
    if (field.field_type === "secret") {
      if (!field.has_stored_value && !secrets[field.key]?.trim()) {
        return `${field.label} is required.`;
      }
      continue;
    }
    if (field.field_type === "mode") continue;
    const raw = draft[field.key]?.trim() ?? "";
    if (!raw || (field.key === "key_id" && looksMasked(raw))) {
      return `${field.label} is required.`;
    }
  }
  return null;
}

export function IntegrationConfigureModal({
  providerCode,
  onClose,
}: {
  providerCode: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [showSecret, setShowSecret] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState({
    open: false,
    title: "",
    message: "",
    tone: "success" as "success" | "error",
  });

  const { data, isLoading } = useQuery({
    queryKey: integrationEditorKey(providerCode),
    queryFn: () => fetchIntegrationEditor(providerCode),
  });

  useEffect(() => {
    if (data?.fields) {
      setDraft(fieldsToDraft(data.fields));
      setSecrets({});
    }
  }, [data]);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["super-admin", "integrations-page"] });
    await queryClient.invalidateQueries({ queryKey: integrationEditorKey(providerCode) });
  };

  const isConnectAction = !data?.connected;

  const saveMutation = useMutation({
    mutationFn: async () => {
      const fields = data?.fields ?? [];
      const validationError = validateBeforeSave(fields, draft, secrets, isConnectAction);
      if (validationError) {
        throw new Error(validationError);
      }
      const keyId = draft.key_id?.trim();
      return saveIntegrationEditor(providerCode, {
        mode: draft.mode,
        key_id: keyId && !looksMasked(keyId) ? keyId : undefined,
        key_secret: secrets.key_secret?.trim() || undefined,
        webhook_url: draft.webhook_url?.trim() || undefined,
        webhook_secret: secrets.webhook_secret?.trim() || undefined,
        region: draft.region?.trim() || undefined,
        bucket_name: draft.bucket_name?.trim() || undefined,
        connect: isConnectAction,
      });
    },
    onSuccess: async (result) => {
      await invalidate();
      if (result.connected) {
        setFeedback({
          open: true,
          title: "Connected",
          message: result.message,
          tone: "success",
        });
        return;
      }
      setFeedback({
        open: true,
        title: "Saved",
        message: result.message,
        tone: "success",
      });
    },
    onError: (error: Error) => {
      setFeedback({
        open: true,
        title: isConnectAction ? "Could not connect" : "Could not save",
        message: error.message || "Check required fields and try again.",
        tone: "error",
      });
    },
  });

  const testMutation = useMutation({
    mutationFn: () => testIntegrationConnection(providerCode),
    onSuccess: async (result) => {
      await invalidate();
      setFeedback({
        open: true,
        title: result.status === "ok" ? "Connection healthy" : "Test completed",
        message: result.message,
        tone: result.status === "ok" ? "success" : "error",
      });
    },
  });

  const alertStyles = useMemo(() => {
    const tone = data?.health_alert?.tone ?? "muted";
    if (tone === "success") return "border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]";
    if (tone === "warning") return "border-[#fde68a] bg-[#fffbeb] text-[#92400e]";
    return "border-[#e2e8f0] bg-[#f8fafc] text-[#475569]";
  }, [data?.health_alert?.tone]);

  const dialogTitleId = `integration-config-${providerCode}`;

  return (
    <>
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
        <button
          type="button"
          className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
          aria-label="Close dialog"
          onClick={onClose}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          className="relative flex max-h-[min(92vh,760px)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.2)]"
        >
          <div className="flex shrink-0 items-start gap-3 border-b border-[#e2e8f0] px-6 py-5">
            <IntegrationCardIcon iconKey={data?.icon_key ?? "key"} />
            <div className="min-w-0 flex-1">
              <h2 id={dialogTitleId} className="text-lg font-semibold text-[#0f172a]">
                {data?.title ?? providerCode}
              </h2>
              <p className="mt-1 text-sm leading-snug text-[#64748b]">{data?.subtitle ?? ""}</p>
            </div>
            <button
              type="button"
              className="shrink-0 rounded-lg p-2 text-[#64748b] hover:bg-[#f1f5f9]"
              onClick={onClose}
              aria-label="Close"
            >
              <X className="size-[18px]" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {isLoading && !data ? (
              <p className="text-sm text-[#64748b]">Loading…</p>
            ) : (
              <div className="space-y-5">
                {data?.guide_title && (data.guide_items?.length ?? 0) > 0 ? (
                  <section className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3.5">
                    <p className="text-sm font-semibold text-[#334155]">{data.guide_title}</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#64748b]">
                      {data.guide_items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {(data?.fields ?? []).map((field) => {
                  if (field.field_type === "mode") {
                    return (
                      <div key={field.key}>
                        <p className="mb-2 text-sm text-[#334155]">Mode</p>
                        <div className="flex gap-2">
                          {(["live", "test"] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              disabled={!data?.can_manage}
                              className={cn(
                                "inline-flex h-[34px] items-center gap-2 rounded-lg border px-3 text-sm capitalize",
                                draft.mode === mode
                                  ? "border-[#2563eb] font-medium text-[#2563eb]"
                                  : "border-[#e2e8f0] text-[#64748b]",
                              )}
                              onClick={() => setDraft((d) => ({ ...d, mode }))}
                            >
                              <span
                                className={cn(
                                  "inline-flex size-4 items-center justify-center rounded-full border",
                                  draft.mode === mode ? "border-[#2563eb]" : "border-[#cbd5e1]",
                                )}
                              >
                                {draft.mode === mode ? (
                                  <span className="size-1.5 rounded-full bg-[#2563eb]" />
                                ) : null}
                              </span>
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  const isSecret = field.field_type === "secret";
                  const typedSecret = secrets[field.key] ?? "";
                  const value = isSecret ? typedSecret : draft[field.key] ?? "";
                  const setValue = (next: string) => {
                    if (isSecret) setSecrets((s) => ({ ...s, [field.key]: next }));
                    else setDraft((d) => ({ ...d, [field.key]: next }));
                  };

                  return (
                    <div key={field.key}>
                      <label className="mb-2 flex text-sm text-[#334155]" htmlFor={`int-${field.key}`}>
                        {field.label}
                        {field.required ? <span className="ml-0.5 text-[#dc2626]">*</span> : null}
                      </label>
                      <div className="relative">
                        <Input
                          id={`int-${field.key}`}
                          type={isSecret && !showSecret[field.key] ? "password" : "text"}
                          className={cn(
                            inputClass,
                            isSecret && "pr-10",
                            field.field_type === "url" && "font-mono text-[13px]",
                            field.read_only && "bg-[#f8fafc] text-[#64748b]",
                          )}
                          placeholder={
                            isSecret && field.has_stored_value && !typedSecret
                              ? field.placeholder
                              : field.placeholder
                          }
                          value={value}
                          readOnly={field.read_only}
                          disabled={!data?.can_manage && !field.read_only}
                          onChange={(e) => setValue(e.target.value)}
                        />
                        {isSecret ? (
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                            onClick={() =>
                              setShowSecret((s) => ({ ...s, [field.key]: !s[field.key] }))
                            }
                            aria-label={showSecret[field.key] ? "Hide secret" : "Show secret"}
                          >
                            {showSecret[field.key] ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        ) : null}
                      </div>
                      {field.helper_text ? (
                        <p className="mt-2 text-xs leading-relaxed text-[#64748b]">{field.helper_text}</p>
                      ) : null}
                    </div>
                  );
                })}

                {data?.health_alert ? (
                  <div className={cn("flex gap-3 rounded-lg border p-4", alertStyles)}>
                    {data.health_alert.tone === "success" ? (
                      <CheckCircle2 className="mt-0.5 size-[18px] shrink-0" aria-hidden />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-[18px] shrink-0" aria-hidden />
                    )}
                    <div>
                      <p className="text-sm font-semibold">{data.health_alert.title}</p>
                      <p className="mt-1 text-sm opacity-90">{data.health_alert.message}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex shrink-0 justify-end gap-2.5 border-t border-[#e2e8f0] bg-[#fafbfc] px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-[38px] rounded-lg border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
              onClick={onClose}
              disabled={saveMutation.isPending}
            >
              Cancel
            </Button>
            {data?.can_test_connection ? (
              <Button
                type="button"
                variant="outline"
                className="h-[38px] rounded-lg border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
                disabled={testMutation.isPending || saveMutation.isPending}
                onClick={() => testMutation.mutate()}
              >
                Test connection
              </Button>
            ) : null}
            {data?.can_manage ? (
              <Button
                type="button"
                className="h-[38px] rounded-lg border border-transparent bg-[#2563eb] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#1d4ed8] disabled:opacity-60"
                disabled={saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                {saveMutation.isPending
                  ? isConnectAction
                    ? "Connecting…"
                    : "Saving…"
                  : (data.save_label ?? (data.connected ? "Save" : "Connect"))}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}