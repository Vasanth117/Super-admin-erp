"use client";

import { AlertTriangle, Copy, Eye, EyeOff, Info, X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import type { ApiKeyCreateForm, ApiKeyCreateResult } from "@/features/super-admin/types/platform-api-developer-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const inputCls =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

export function ApiKeyRevealModal({
  result,
  onClose,
}: {
  result: ApiKeyCreateResult;
  onClose: () => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-[480px] rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <ModalHeader icon={<Info className="size-5 text-[#ca8a04]" />} title="Copy your new API key now" onClose={onClose}>
          For security, this is the only time the full key is available. Store it in your secrets manager — it cannot be
          shown again.
        </ModalHeader>
        <p className="mt-4 text-xs text-[#64748b]">API key · {result.name}</p>
        <div className="relative mt-2">
          <Input
            readOnly
            type={show ? "text" : "password"}
            className={cn(inputCls, "pr-10 font-mono text-[13px]")}
            value={result.full_key}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8]"
            onClick={() => setShow((s) => !s)}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-9 w-full border-[#e2e8f0]"
          onClick={() => void navigator.clipboard.writeText(result.full_key)}
        >
          <Copy className="mr-2 size-4" />
          Copy to clipboard
        </Button>
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#f1f5f9] pt-4 text-xs">
          <div>
            <p className="text-[#94a3b8]">Scope</p>
            <p className="mt-1 font-medium text-[#0f172a]">{result.scope_label}</p>
          </div>
          <div>
            <p className="text-[#94a3b8]">Tenant</p>
            <p className="mt-1 font-medium text-[#0f172a]">{result.tenant_label}</p>
          </div>
          <div>
            <p className="text-[#94a3b8]">Expires</p>
            <p className="mt-1 font-medium text-[#0f172a]">{result.expires_label}</p>
          </div>
        </div>
        <ModalFooter primaryLabel="I have stored the key" onPrimary={onClose} />
      </div>
    </div>
  );
}

function ModalHeader({
  icon,
  title,
  children,
  onClose,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 items-center justify-center rounded-full bg-[#fef9c3]">{icon}</span>
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold text-[#0f172a]">{title}</h3>
        <p className="mt-1 text-sm text-[#64748b]">{children}</p>
      </div>
      <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#64748b] hover:bg-[#f1f5f9]">
        <X className="size-4" />
      </button>
    </div>
  );
}

function ModalFooter({ primaryLabel, onPrimary }: { primaryLabel: string; onPrimary: () => void }) {
  return (
    <div className="mt-6 flex justify-end">
      <Button
        type="button"
        className="h-[38px] rounded-lg border-transparent bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
        onClick={onPrimary}
      >
        {primaryLabel}
      </Button>
    </div>
  );
}

export function ApiKeyRevokeModal({
  keyName,
  keyDisplay,
  pending,
  onClose,
  onConfirm,
}: {
  keyName: string;
  keyDisplay: string;
  pending: boolean;
  onClose: () => void;
  onConfirm: (confirm: string) => void;
}) {
  const [confirm, setConfirm] = useState("");
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-[440px] rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <ModalHeader
          icon={<AlertTriangle className="size-5 text-[#dc2626]" />}
          title={`Revoke "${keyName}"?`}
          onClose={onClose}
        >
          Requests using <span className="font-mono text-[#334155]">{keyDisplay}</span> will fail with 401 immediately.
          This cannot be undone — create a new key to restore access.
        </ModalHeader>
        <label className="mt-5 block text-sm text-[#334155]">
          Type REVOKE to confirm <span className="text-[#dc2626]">*</span>
        </label>
        <Input
          className={cn(inputCls, "mt-2")}
          value={confirm}
          placeholder="REVOKE"
          disabled={pending}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <ModalFooterRow
          pending={pending}
          confirm={confirm}
          onCancel={onClose}
          onConfirm={() => onConfirm(confirm)}
        />
      </div>
    </div>
  );
}

function ModalFooterRow({
  pending,
  confirm,
  onCancel,
  onConfirm,
}: {
  pending: boolean;
  confirm: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="mt-6 flex justify-end gap-2">
      <Button type="button" variant="outline" className="h-[38px] border-[#e2e8f0]" disabled={pending} onClick={onCancel}>
        Cancel
      </Button>
      <Button
        type="button"
        disabled={pending || confirm.trim().toUpperCase() !== "REVOKE"}
        className="h-[38px] bg-[#dc2626] px-4 text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-50"
        onClick={onConfirm}
      >
        Revoke key
      </Button>
    </div>
  );
}

export function WebhookCreateModal({
  open,
  eventOptions,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  eventOptions: string[];
  pending: boolean;
  onClose: () => void;
  onSubmit: (payload: { endpoint_url: string; event_types: string[] }) => void;
}) {
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setUrl("");
    setEvents([]);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-[440px] rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-[#0f172a]">Add webhook endpoint</h3>
        <p className="mt-1 text-sm text-[#64748b]">We will POST signed payloads to your URL when selected events occur.</p>
        <label className="mt-4 block text-sm text-[#334155]">Endpoint URL *</label>
        <Input
          className={cn(inputCls, "mt-1 font-mono text-[13px]")}
          placeholder="https://hooks.yourdomain.com/erp"
          value={url}
          disabled={pending}
          onChange={(e) => setUrl(e.target.value)}
        />
        <p className="mt-4 text-sm text-[#334155]">Events *</p>
        <div className="mt-2 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
          {eventOptions.map((eventType) => {
            const on = events.includes(eventType);
            return (
              <button
                key={eventType}
                type="button"
                disabled={pending}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium",
                  on ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]" : "border-[#e2e8f0] text-[#64748b]",
                )}
                onClick={() =>
                  setEvents((list) =>
                    on ? list.filter((x) => x !== eventType) : [...list, eventType],
                  )
                }
              >
                {eventType}
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" className="h-[38px] border-[#e2e8f0]" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={pending || !url.trim() || events.length === 0}
            className="h-[38px] bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50"
            onClick={() =>
              onSubmit({
                endpoint_url: url.trim(),
                event_types: events,
              })
            }
          >
            Add endpoint
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ApiKeyCreateModal({
  open,
  form,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  form: ApiKeyCreateForm | undefined;
  pending: boolean;
  onClose: () => void;
  onSubmit: (payload: { name: string; scopes: string[]; tenant_id?: string }) => void;
}) {
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<string[]>([]);
  const [tenantId, setTenantId] = useState("");

  useEffect(() => {
    if (!open) return;
    setName("");
    setScopes([]);
    setTenantId("");
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-[#0f172a]">Create API key</h3>
        <p className="mt-1 text-sm text-[#64748b]">Name the key and choose scopes. The secret is shown once after creation.</p>
        <label className="mt-4 block text-sm text-[#334155]">Name *</label>
        <Input className={cn(inputCls, "mt-1")} value={name} onChange={(e) => setName(e.target.value)} disabled={pending} />
        <p className="mt-4 text-sm text-[#334155]">Scopes *</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(form?.scope_options ?? []).map((scope) => {
            const on = scopes.includes(scope);
            return (
              <button
                key={scope}
                type="button"
                disabled={pending}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium",
                  on ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]" : "border-[#e2e8f0] text-[#64748b]",
                )}
                onClick={() =>
                  setScopes((s) => (on ? s.filter((x) => x !== scope) : [...s, scope]))
                }
              >
                {scope}
              </button>
            );
          })}
        </div>
        <label className="mt-4 block text-sm text-[#334155]">Tenant</label>
        <select
          className={cn(inputCls, "mt-1")}
          value={tenantId}
          disabled={pending}
          onChange={(e) => setTenantId(e.target.value)}
        >
          {(form?.tenant_options ?? []).map((o) => (
            <option key={o.value || "platform"} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" className="h-[38px] border-[#e2e8f0]" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={pending || !name.trim() || scopes.length === 0}
            className="h-[38px] bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50"
            onClick={() =>
              onSubmit({
                name: name.trim(),
                scopes,
                tenant_id: tenantId || undefined,
              })
            }
          >
            Create key
          </Button>
        </div>
      </div>
    </div>
  );
}