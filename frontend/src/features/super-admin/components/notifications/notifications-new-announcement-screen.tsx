"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, ChevronDown, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  fetchNotificationNewForm,
  previewNotificationAnnouncement,
  saveNotificationAnnouncement,
} from "@/features/super-admin/api/notifications-page";
import { FormPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import {
  helpdeskFieldClass,
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
  helpdeskTextareaClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { notificationNewFormKey, notificationsPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function ChannelToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
        checked
          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
          : "border-[#e2e8f0] bg-white text-[#334155] hover:bg-[#f8fafc]",
      )}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded border text-[10px]",
          checked ? "border-[#2563eb] bg-[#2563eb] text-white" : "border-[#cbd5e1] bg-white",
        )}
      >
        {checked ? "✓" : ""}
      </span>
      {label}
    </button>
  );
}

export function NotificationsNewAnnouncementScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: form, isLoading, isError, error, refetch } = useQuery({
    queryKey: notificationNewFormKey(),
    queryFn: fetchNotificationNewForm,
    meta: { suppressErrorModal: true },
  });

  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState("all_tenants");
  const [recipient, setRecipient] = useState("college_admins");
  const [channelEmail, setChannelEmail] = useState(true);
  const [channelInApp, setChannelInApp] = useState(true);
  const [channelSms, setChannelSms] = useState(false);
  const [body, setBody] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [priority, setPriority] = useState("normal");

  useEffect(() => {
    if (!form) return;
    setAudience(form.audience_options[0]?.value ?? "all_tenants");
    setRecipient(form.recipient_options[0]?.value ?? "college_admins");
    setChannelEmail(form.channel_defaults.email);
    setChannelInApp(form.channel_defaults.in_app);
    setChannelSms(form.channel_defaults.sms);
    setScheduledFor(form.default_scheduled_for_local);
    setPriority(form.priority_options[0]?.value ?? "normal");
  }, [form]);

  const previewInput = useMemo(
    () => ({
      title,
      audience_preset: audience,
      recipient_preset: recipient,
      channel_email: channelEmail,
      channel_in_app: channelInApp,
      channel_sms: channelSms,
      body,
    }),
    [title, audience, recipient, channelEmail, channelInApp, channelSms, body],
  );

  const { data: preview } = useQuery({
    queryKey: ["super-admin", "notifications-preview", previewInput],
    queryFn: () => previewNotificationAnnouncement(previewInput),
    enabled: Boolean(form),
  });

  const saveMutation = useMutation({
    mutationFn: saveNotificationAnnouncement,
    onSuccess: async (result, variables) => {
      if (variables.intent === "test") return;
      await queryClient.invalidateQueries({ queryKey: notificationsPageKey("announcements") });
      router.push("/notifications?tab=announcements");
    },
  });

  function submit(intent: "draft" | "schedule" | "test") {
    saveMutation.mutate({
      title,
      audience_preset: audience,
      recipient_preset: recipient,
      channel_email: channelEmail,
      channel_in_app: channelInApp,
      channel_sms: channelSms,
      body,
      scheduled_for_local: scheduledFor,
      priority,
      intent,
    });
  }

  if (isLoading && !form) {
    return <FormPageSkeleton ariaLabel="Loading announcement form" sections={4} withBackLink />;
  }

  if (isError && !form) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">New announcement</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load the form."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/notifications?tab=announcements"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748b] hover:text-[#334155]"
          >
            <ArrowLeft className="size-4" />
            {form?.back_label ?? "Announcements"}
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0f172a]">{form?.page_title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className={helpdeskOutlineButtonClass}
            disabled={saveMutation.isPending || !title.trim()}
            onClick={() => submit("draft")}
          >
            Save draft
          </Button>
          <button
            type="button"
            className="px-2 text-sm font-medium text-[#2563eb] hover:underline disabled:opacity-50"
            disabled={saveMutation.isPending || !title.trim()}
            onClick={() => submit("test")}
          >
            Send test
          </button>
          <Button
            type="button"
            className={helpdeskPrimaryButtonClass}
            disabled={saveMutation.isPending || !title.trim()}
            onClick={() => submit("schedule")}
          >
            Schedule
          </Button>
        </div>
      </div>

      {saveMutation.isSuccess && saveMutation.variables?.intent === "test" ? (
        <div className="rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-4 py-3 text-sm text-[#1e40af]">
          {saveMutation.data.message}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 sm:p-6">
          <div className="space-y-5">
            <div>
              <label htmlFor="ann-title" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                Title <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="ann-title"
                className={helpdeskFieldClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Scheduled maintenance · 14 Dec, 01:00–03:00 IST"
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ann-audience" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                  Audience <span className="text-[#dc2626]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="ann-audience"
                    className={cn(helpdeskFieldClass, "appearance-none pr-9")}
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                  >
                    {(form?.audience_options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                </div>
              </div>
              <div>
                <label htmlFor="ann-recipients" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                  Recipients <span className="text-[#dc2626]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="ann-recipients"
                    className={cn(helpdeskFieldClass, "appearance-none pr-9")}
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  >
                    {(form?.recipient_options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                </div>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-[#64748b]">
                Channels <span className="text-[#dc2626]">*</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <ChannelToggle label="Email" checked={channelEmail} onChange={setChannelEmail} />
                <ChannelToggle label="In-app banner" checked={channelInApp} onChange={setChannelInApp} />
                <ChannelToggle label="SMS" checked={channelSms} onChange={setChannelSms} />
              </div>
            </div>
            <div>
              <label htmlFor="ann-body" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                Message <span className="text-[#dc2626]">*</span>
              </label>
              <textarea
                id="ann-body"
                className={helpdeskTextareaClass}
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe the maintenance window, impact, and actions colleges should take…"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ann-send-at" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                  Send at
                </label>
                <div className="relative">
                  <input
                    id="ann-send-at"
                    type="datetime-local"
                    className={cn(helpdeskFieldClass, "pr-10")}
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                  />
                  <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                </div>
              </div>
              <div>
                <label htmlFor="ann-priority" className="mb-1.5 block text-xs font-medium text-[#64748b]">
                  Priority
                </label>
                <div className="relative">
                  <select
                    id="ann-priority"
                    className={cn(helpdeskFieldClass, "appearance-none pr-9")}
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {(form?.priority_options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">Preview</p>
            <p className="mt-1 text-sm font-medium text-[#64748b]">
              {preview?.preview_channel_label ?? form?.preview_channel_label}
            </p>
            <div className="mt-4 flex gap-3 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] p-4">
              <Info className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-[#0f172a]">
                  {preview?.banner_title ?? "Announcement title"}
                </p>
                <p className="mt-1 text-[#334155]">{preview?.banner_body ?? "Your message preview will appear here."}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 border-t border-[#f1f5f9] pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748b]">Recipients</dt>
                <dd className="font-medium text-[#0f172a]">{preview?.recipients_label ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#64748b]">Estimated SMS cost</dt>
                <dd className="font-medium text-[#0f172a]">{preview?.sms_cost_label ?? "—"}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}