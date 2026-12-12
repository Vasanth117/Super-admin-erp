"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText, Paperclip } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  fetchHelpdeskTicketDetailPage,
  postHelpdeskTicketReply,
  requestHelpdeskSupportAccess,
  resolveHelpdeskTicket,
} from "@/features/super-admin/api/helpdesk-page";
import {
  AVATAR_BG,
  CommanderAvatar,
  StatusPill,
} from "@/features/super-admin/components/incidents/incidents-shared";
import { DetailConversationPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskTicketDetailKey } from "@/features/super-admin/query-keys";
import type { HelpdeskTicketMessageItem } from "@/features/super-admin/types/platform-helpdesk-page";
import {
  helpdeskOutlineButtonClass,
  helpdeskPrimaryButtonClass,
} from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function messageBubbleClass(msg: HelpdeskTicketMessageItem): string {
  if (msg.message_kind === "internal" || msg.is_internal) {
    return "border-[#fde68a] bg-[#fffbeb]";
  }
  if (msg.message_kind === "staff") {
    return "border-[#bfdbfe] bg-[#eff6ff]";
  }
  return "border-[#e2e8f0] bg-white";
}

export function HelpdeskTicketDetailScreen({ ticketId }: { ticketId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [reply, setReply] = useState("");
  const [internalNext, setInternalNext] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: helpdeskTicketDetailKey(ticketId),
    queryFn: () => fetchHelpdeskTicketDetailPage(ticketId),
    meta: { suppressErrorModal: true },
  });

  const replyMutation = useMutation({
    mutationFn: (body: { body: string; is_internal: boolean }) =>
      postHelpdeskTicketReply(ticketId, body),
    onSuccess: (next) => {
      queryClient.setQueryData(helpdeskTicketDetailKey(ticketId), next);
      setReply("");
      setInternalNext(false);
    },
  });

  const resolveMutation = useMutation({
    mutationFn: () => resolveHelpdeskTicket(ticketId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "helpdesk-page"] });
      router.push("/helpdesk?tab=resolved");
    },
  });

  const supportAccessMutation = useMutation({
    mutationFn: () => requestHelpdeskSupportAccess(ticketId),
    onSuccess: (next) => {
      queryClient.setQueryData(helpdeskTicketDetailKey(ticketId), next);
    },
  });

  if (isLoading && !data) return <DetailConversationPageSkeleton />;

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
        {error instanceof Error ? error.message : "Ticket not found."}
      </div>
    );
  }

  const accessActive = data.support_access_label.startsWith("Active");

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      <Link
        href="/helpdesk"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748b] hover:text-[#334155]"
      >
        <ArrowLeft className="size-4" />
        Tickets
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-[22px] font-bold leading-8 tracking-[-0.02em] text-[#0f172a] sm:text-2xl">
            {data.display_title}
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <StatusPill label={data.priority_label} tone={data.priority_tone} />
            <StatusPill label={data.status_label} tone={data.status_tone} />
          </div>
        </div>
        {data.can_manage ? (
          <div className="flex shrink-0 flex-wrap gap-2">
            {data.can_request_support_access ? (
              <Button
                type="button"
                variant="outline"
                className={helpdeskOutlineButtonClass}
                disabled={supportAccessMutation.isPending || accessActive}
                onClick={() => supportAccessMutation.mutate()}
              >
                Request support access
              </Button>
            ) : null}
            <Button
              type="button"
              className={helpdeskPrimaryButtonClass}
              disabled={resolveMutation.isPending || data.status_label === "Resolved"}
              onClick={() => resolveMutation.mutate()}
            >
              Resolve
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 sm:p-6">
            <div className="space-y-6">
              {data.messages.map((msg) => (
                <article key={msg.message_id} className="flex gap-3">
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      AVATAR_BG[msg.avatar_tone] ?? AVATAR_BG.slate,
                    )}
                  >
                    {msg.author_initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-sm font-semibold text-[#0f172a]">{msg.author_name}</span>
                        <span className="ml-2 text-xs text-[#94a3b8]">{msg.author_role}</span>
                      </div>
                      <time className="text-xs text-[#94a3b8]">{msg.time_label}</time>
                    </div>
                    <div
                      className={cn(
                        "mt-2 rounded-lg border px-3.5 py-3 text-sm leading-relaxed text-[#334155]",
                        messageBubbleClass(msg),
                      )}
                    >
                      {msg.message_kind === "internal" || msg.is_internal ? (
                        <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[11px] font-semibold text-[#b45309]">
                          Internal note
                        </span>
                      ) : null}
                      <p className="whitespace-pre-wrap">{msg.body}</p>
                      {msg.attachment_name ? (
                        <button
                          type="button"
                          className="mt-3 inline-flex items-center gap-2 rounded-md border border-[#e2e8f0] bg-white px-2.5 py-1.5 text-left text-xs text-[#475569] hover:bg-[#f8fafc]"
                        >
                          <Paperclip className="size-3.5 shrink-0 text-[#64748b]" />
                          <span>
                            {msg.attachment_name}
                            {msg.attachment_size_label ? (
                              <span className="text-[#94a3b8]"> · {msg.attachment_size_label}</span>
                            ) : null}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {data.can_manage ? (
            <div
              className={cn(
                "rounded-xl border bg-white p-4",
                internalNext ? "border-[#fde68a]" : "border-[#e2e8f0]",
              )}
            >
              <textarea
                className={cn(
                  "min-h-[100px] w-full resize-y rounded-lg border px-3 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] outline-none focus:ring-2 focus:ring-[#dbeafe]",
                  internalNext ? "border-[#fde68a] bg-[#fffbeb]" : "border-[#e2e8f0] bg-white",
                )}
                placeholder="Write a reply… (Shift+Enter for new line)"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (!reply.trim() || replyMutation.isPending) return;
                    replyMutation.mutate({ body: reply.trim(), is_internal: internalNext });
                  }
                }}
              />
              <div className="mt-3 flex flex-col gap-3 border-t border-[#f1f5f9] pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[#2563eb] hover:bg-[#eff6ff]"
                  >
                    <Paperclip className="size-4" />
                    Attach
                  </button>
                  <Button
                    type="button"
                    variant="outline"
                    className={cn(
                      helpdeskOutlineButtonClass,
                      "h-10",
                      internalNext && "border-[#fde68a] bg-[#fffbeb] text-[#b45309] hover:bg-[#fffbeb]",
                    )}
                    onClick={() => setInternalNext((v) => !v)}
                  >
                    Internal note
                  </Button>
                </div>
                <Button
                  type="button"
                  className={cn(helpdeskPrimaryButtonClass, "min-w-[7.5rem] shrink-0")}
                  disabled={!reply.trim() || replyMutation.isPending}
                  onClick={() => replyMutation.mutate({ body: reply.trim(), is_internal: internalNext })}
                >
                  {replyMutation.isPending ? "Sending…" : "Send reply"}
                </Button>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#0f172a]">Ticket details</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs text-[#94a3b8]">College</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{data.college_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Category</dt>
                <dd className="mt-1 text-[#334155]">{data.category_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Priority</dt>
                <dd className="mt-1">
                  <StatusPill label={data.priority_label} tone={data.priority_tone} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">SLA</dt>
                <dd className="mt-1 font-semibold text-[#0f172a]">{data.sla_resolve_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Assignee</dt>
                <dd className="mt-1">
                  {data.assignee_name === "Unassigned" ? (
                    <span className="text-[#94a3b8]">Unassigned</span>
                  ) : (
                    <CommanderAvatar
                      initials={data.assignee_initials}
                      tone={data.assignee_tone}
                      name={data.assignee_name}
                    />
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Support access</dt>
                <dd className="mt-1">
                  <StatusPill label={data.support_access_label} tone={data.support_access_tone} />
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#0f172a]">Related</h2>
            <ul className="mt-3 divide-y divide-[#f1f5f9]">
              {data.related_tickets.map((rel) => (
                <li key={rel.ticket_id}>
                  <Link
                    href={rel.href}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-90"
                  >
                    <div className="flex min-w-0 items-start gap-2">
                      <FileText className="mt-0.5 size-4 shrink-0 text-[#94a3b8]" aria-hidden />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0f172a]">{rel.display_title}</p>
                        {rel.subtitle ? (
                          <p className="mt-0.5 text-xs text-[#94a3b8]">{rel.subtitle}</p>
                        ) : null}
                      </div>
                    </div>
                    <StatusPill label={rel.status_label} tone={rel.status_tone} />
                  </Link>
                </li>
              ))}
              {!data.related_tickets.length ? (
                <li className="py-2 text-sm text-[#64748b]">No related tickets.</li>
              ) : null}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}