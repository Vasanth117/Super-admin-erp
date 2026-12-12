"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  fetchIncidentDetailPage,
  postIncidentStatusUpdate,
  resolveIncident,
} from "@/features/super-admin/api/incidents-page";
import {
  CommanderAvatar,
  StatusPill,
} from "@/features/super-admin/components/incidents/incidents-shared";
import { DetailConversationPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { incidentDetailPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const TONE_DOT: Record<string, string> = {
  info: "bg-[#3b82f6]",
  warning: "bg-[#f97316]",
  danger: "bg-[#ef4444]",
  muted: "bg-[#94a3b8]",
};

export function IncidentDetailScreen({ incidentId }: { incidentId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateOpen, setUpdateOpen] = useState(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: incidentDetailPageKey(incidentId),
    queryFn: () => fetchIncidentDetailPage(incidentId),
    meta: { suppressErrorModal: true },
  });

  const statusMutation = useMutation({
    mutationFn: (message: string) => postIncidentStatusUpdate(incidentId, { message }),
    onSuccess: (next) => {
      queryClient.setQueryData(incidentDetailPageKey(incidentId), next);
      setUpdateMessage("");
      setUpdateOpen(false);
    },
  });

  const resolveMutation = useMutation({
    mutationFn: () => resolveIncident(incidentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "incidents-page"] });
      router.push("/incidents?tab=resolved");
    },
  });

  if (isLoading && !data) return <DetailConversationPageSkeleton />;

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
        {error instanceof Error ? error.message : "Incident not found."}
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full max-w-none space-y-6">
      <Link
        href="/incidents"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563eb] hover:text-[#1d4ed8]"
      >
        <ArrowLeft className="size-4" />
        Incidents
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold leading-8 text-[#0f172a]">{data.display_title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <StatusPill label={data.severity_label} tone={data.severity_tone} />
            <StatusPill label={data.status_label} tone={data.status_tone} />
          </div>
        </div>
        {data.can_manage ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10 border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#0f172a] shadow-none hover:bg-[#f8fafc]"
              onClick={() => setUpdateOpen(true)}
            >
              Post status update
            </Button>
            <Button
              type="button"
              className="h-10 border-transparent bg-[#2563eb] px-4 text-sm font-medium text-white shadow-none hover:bg-[#1d4ed8]"
              disabled={resolveMutation.isPending}
              onClick={() => resolveMutation.mutate()}
            >
              Resolve incident
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">Timeline</h2>
          <ol className="mt-4 space-y-5">
            {data.timeline.map((item, i) => (
              <li key={`${item.time_label}-${i}`} className="flex gap-3">
                <span className="w-12 shrink-0 text-right text-xs text-[#94a3b8]">{item.time_label}</span>
                <span
                  className={cn("mt-1 size-2.5 shrink-0 rounded-full", TONE_DOT[item.tone] ?? TONE_DOT.muted)}
                />
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{item.title}</p>
                  <p className="mt-0.5 text-sm text-[#64748b]">{item.body}</p>
                  {item.is_public ? (
                    <span className="mt-1.5 inline-flex rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#64748b]">
                      Public
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
            {!data.timeline.length ? (
              <li className="text-sm text-[#64748b]">No timeline entries yet.</li>
            ) : null}
          </ol>
        </section>

        <section className="space-y-4">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#0f172a]">Details</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs text-[#94a3b8]">Commander</dt>
                <dd className="mt-1">
                  <CommanderAvatar
                    initials={data.commander_initials}
                    tone={data.commander_tone}
                    name={data.commander_name}
                  />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Started</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{data.started_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Duration</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{data.duration_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Affected tenants</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{data.affected_tenants_label}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94a3b8]">Affected services</dt>
                <dd className="mt-1 font-medium text-[#0f172a]">{data.affected_services_label}</dd>
              </div>
            </dl>
          </div>

          {data.info_banner ? (
            <div className="flex gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-sm text-[#1e40af]">
              <Info className="mt-0.5 size-4 shrink-0" />
              <p>{data.info_banner}</p>
            </div>
          ) : null}
        </section>
      </div>

      {updateOpen ? (
        <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close"
            onClick={() => setUpdateOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-[#0f172a]">Post status update</h3>
            <Input
              className="mt-4"
              placeholder="Message for the status page…"
              value={updateMessage}
              onChange={(e) => setUpdateMessage(e.target.value)}
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setUpdateOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                disabled={!updateMessage.trim() || statusMutation.isPending}
                onClick={() => statusMutation.mutate(updateMessage.trim())}
              >
                Post
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}