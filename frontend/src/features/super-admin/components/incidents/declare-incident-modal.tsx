"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";

import { declareIncident } from "@/features/super-admin/api/incidents-page";
import { incidentsPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

export function DeclareIncidentModal({
  onClose,
  onDeclared,
}: {
  onClose: () => void;
  onDeclared: (incidentId: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("high");
  const [affected, setAffected] = useState("");
  const [services, setServices] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: declareIncident,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "incidents-page"] });
      await queryClient.invalidateQueries({ queryKey: incidentsPageKey("open") });
      onDeclared(data.incident_id);
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0f172a]">Declare incident</h2>
          <button type="button" className="text-[#94a3b8] hover:text-[#64748b]" onClick={onClose}>
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-[#64748b]">Creates an open incident and timeline entry.</p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate({
              title,
              description,
              severity,
              affected_summary: affected,
              affected_services: services || undefined,
            });
          }}
        >
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Title</label>
            <Input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Description</label>
            <textarea
              className="min-h-[88px] w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Severity</label>
              <select
                className={inputClass}
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Affected (summary)</label>
              <Input className={inputClass} value={affected} onChange={(e) => setAffected(e.target.value)} placeholder="64 tenants · OTP" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748b]">Affected services</label>
            <Input className={inputClass} value={services} onChange={(e) => setServices(e.target.value)} placeholder="SMS, OTP" />
          </div>
          {mutation.isError ? (
            <p className="text-sm text-[#b91c1c]">{(mutation.error as Error).message}</p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              Declare incident
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}