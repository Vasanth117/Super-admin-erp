"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, X } from "lucide-react";
import { useState } from "react";

import { createHelpdeskTicket } from "@/features/super-admin/api/helpdesk-page";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
  helpdeskTextareaClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import type { HelpdeskFilterOption } from "@/features/super-admin/types/platform-helpdesk-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function ModalSelect({
  id,
  label,
  value,
  onChange,
  options,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-[#64748b]">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={cn(helpdeskFieldClass, "appearance-none pr-9")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
      </div>
    </div>
  );
}

export function HelpdeskNewTicketModal({
  colleges,
  categories,
  onClose,
  onCreated,
}: {
  colleges: HelpdeskFilterOption[];
  categories: HelpdeskFilterOption[];
  onClose: () => void;
  onCreated: (ticketId: string) => void;
}) {
  const [tenantId, setTenantId] = useState(colleges[0]?.value ?? "");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]?.value ?? "general");
  const [priority, setPriority] = useState("medium");
  const queryClient = useQueryClient();

  const canSubmit =
    Boolean(tenantId) && subject.trim().length >= 3 && description.trim().length >= 3;

  const mutation = useMutation({
    mutationFn: createHelpdeskTicket,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "helpdesk-page"] });
      onCreated(data.ticket_id);
      onClose();
    },
  });

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative flex w-full max-w-lg flex-col rounded-xl border border-[#e2e8f0] bg-white shadow-xl">
        <div className="p-6 pb-0">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#0f172a]">New ticket</h2>
            <button type="button" className="text-[#94a3b8] hover:text-[#64748b]" onClick={onClose}>
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-1 text-sm text-[#64748b]">Log a support ticket on behalf of a college.</p>
        </div>
        <form
          className="flex flex-col p-6 pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSubmit) return;
            mutation.mutate({
              tenant_id: tenantId,
              subject: subject.trim(),
              description: description.trim(),
              category,
              priority,
            });
          }}
        >
          <div className="space-y-4">
            <ModalSelect
              id="helpdesk-college"
              label="College"
              value={tenantId}
              onChange={setTenantId}
              options={colleges}
              required
            />
            <div>
              <label htmlFor="helpdesk-subject" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                Subject
              </label>
              <input
                id="helpdesk-subject"
                className={helpdeskFieldClass}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                minLength={3}
                required
              />
            </div>
            <div>
              <label htmlFor="helpdesk-description" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                Description
              </label>
              <textarea
                id="helpdesk-description"
                className={helpdeskTextareaClass}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                minLength={3}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ModalSelect
                id="helpdesk-category"
                label="Category"
                value={category}
                onChange={setCategory}
                options={categories}
              />
              <ModalSelect
                id="helpdesk-priority"
                label="Priority"
                value={priority}
                onChange={setPriority}
                options={[
                  { value: "urgent", label: "Critical" },
                  { value: "high", label: "High" },
                  { value: "medium", label: "Medium" },
                  { value: "low", label: "Low" },
                ]}
              />
            </div>
          </div>
          {mutation.isError ? (
            <p className="mt-3 text-sm text-[#dc2626]">
              {mutation.error instanceof Error ? mutation.error.message : "Could not create ticket."}
            </p>
          ) : null}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#f1f5f9] pt-4">
            <Button type="button" variant="outline" className={helpdeskOutlineButtonClass} onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className={helpdeskPrimaryButtonClass}
              disabled={mutation.isPending || !canSubmit}
            >
              {mutation.isPending ? "Creating…" : "Create ticket"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}