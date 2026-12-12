"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown, X } from "lucide-react";
import { useMemo, useState } from "react";

import { fetchNotificationCreateForm } from "@/features/super-admin/api/notifications-page";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
  helpdeskTextareaClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function NotificationsNewAnnouncementModal({
  pending,
  onClose,
  onSubmit,
}: {
  pending: boolean;
  onClose: () => void;
  onSubmit: (body: { title: string; audience_line: string; kind: string; body: string }) => void;
}) {
  const { data: form } = useQuery({
    queryKey: ["super-admin", "notifications-create-form"],
    queryFn: fetchNotificationCreateForm,
  });

  const kindOptions = form?.kind_options ?? [{ value: "general", label: "General" }];
  const audienceOptions = form?.audience_options ?? [{ value: "all_colleges", label: "All active colleges" }];

  const [title, setTitle] = useState("");
  const [kind, setKind] = useState(kindOptions[0]?.value ?? "general");
  const [audience, setAudience] = useState(audienceOptions[0]?.value ?? "all_colleges");
  const [body, setBody] = useState("");

  const audienceLine = useMemo(() => {
    return audienceOptions.find((o) => o.value === audience)?.label ?? "All active colleges";
  }, [audience, audienceOptions]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/40 p-4">
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#e2e8f0] bg-white shadow-xl"
        role="dialog"
        aria-labelledby="new-announcement-title"
      >
        <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
          <h2 id="new-announcement-title" className="text-base font-semibold text-[#0f172a]">
            New announcement
          </h2>
          <button type="button" className="rounded-lg p-1 text-[#64748b] hover:bg-[#f8fafc]" onClick={onClose}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <form
          className="space-y-4 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ title, audience_line: audienceLine, kind, body });
          }}
        >
          <div>
            <label htmlFor="ann-title" className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Title
            </label>
            <input
              id="ann-title"
              className={helpdeskFieldClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={3}
            />
          </div>
          <div>
            <label htmlFor="ann-kind" className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Kind
            </label>
            <div className="relative">
              <select
                id="ann-kind"
                className={cn(helpdeskFieldClass, "appearance-none pr-9")}
                value={kind}
                onChange={(e) => setKind(e.target.value)}
              >
                {kindOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
            </div>
          </div>
          <div>
            <label htmlFor="ann-audience" className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Audience
            </label>
            <div className="relative">
              <select
                id="ann-audience"
                className={cn(helpdeskFieldClass, "appearance-none pr-9")}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                {audienceOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
            </div>
          </div>
          <div>
            <label htmlFor="ann-body" className="mb-1.5 block text-xs font-medium text-[#64748b]">
              Message
            </label>
            <textarea
              id="ann-body"
              className={helpdeskTextareaClass}
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Optional body shown to recipients…"
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#f1f5f9] pt-4">
            <Button type="button" variant="outline" className={helpdeskOutlineButtonClass} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className={helpdeskPrimaryButtonClass} disabled={pending}>
              Save draft
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}