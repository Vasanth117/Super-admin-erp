"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Lock, Mail, Smartphone } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  fetchGlobalSettingsProfilePage,
  saveGlobalSettingsProfile,
} from "@/features/super-admin/api/global-settings-page";
import { GlobalSettingsPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { GlobalSettingsSidebar } from "@/features/super-admin/components/settings/global-settings-sidebar";
import {
  SettingsLabel,
  SettingsSectionCard,
  settingsFieldClass,
  settingsSelectClass,
} from "@/features/super-admin/components/settings/global-settings-ui";
import { ProfilePhotoUpload } from "@/features/super-admin/components/settings/profile-photo-upload";
import { PageHeaderStatusPill, PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { profileInitials } from "@/features/super-admin/hooks/use-sidebar-profile";
import { globalSettingsProfilePageKey, globalSettingsPageKey } from "@/features/super-admin/query-keys";
import type { GlobalSettingsProfileSaveRequest } from "@/features/super-admin/types/platform-global-settings-page";
import { fetchGlobalSettingsPage } from "@/features/super-admin/api/global-settings-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SEC_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  password: Lock,
  mfa: Smartphone,
  recovery: KeyRound,
};

export function GlobalSettingsProfileScreen() {
  const queryClient = useQueryClient();
  const { data: navData } = useQuery({
    queryKey: globalSettingsPageKey("organisation"),
    queryFn: () => fetchGlobalSettingsPage(),
    meta: { suppressErrorModal: true },
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: globalSettingsProfilePageKey(),
    queryFn: fetchGlobalSettingsProfilePage,
    meta: { suppressErrorModal: true },
  });

  const [draft, setDraft] = useState<GlobalSettingsProfileSaveRequest>({});

  useEffect(() => {
    if (!data) return;
    setDraft({
      full_name: data.full_name,
      phone: data.phone ?? "",
      timezone: data.timezone,
      language_code: data.language_code,
    });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => saveGlobalSettingsProfile(draft),
    onSuccess: (page) => {
      queryClient.setQueryData(globalSettingsProfilePageKey(), page);
      toast.success("Profile saved");
    },
  });

  if (isLoading && !data) return <GlobalSettingsPageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">My profile</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const summary = data?.summary;

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "My profile"}
        actions={
          data?.can_edit ? (
            <Button
              type="button"
              className={helpdeskPrimaryButtonClass}
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              {saveMutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <GlobalSettingsSidebar items={navData?.nav_items ?? []} />

        <div className="min-w-0 flex-1 space-y-5">
          {summary ? (
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <ProfilePhotoUpload
                  initials={summary.initials || profileInitials(summary.full_name, summary.email)}
                  profilePhotoRef={summary.profile_photo_ref}
                  canEdit={data?.can_edit ?? false}
                  displayName={summary.full_name}
                />
                <div className="min-w-0 flex-1 sm:pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-semibold text-[#0f172a]">{summary.full_name}</p>
                    <PageHeaderStatusPill dotClassName="bg-[#94a3b8]">{summary.role_label}</PageHeaderStatusPill>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#64748b]">
                    <Mail className="size-4 shrink-0" aria-hidden />
                    {summary.email}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <SettingsSectionCard title="Personal details">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <SettingsLabel htmlFor="prof-name" required>
                  Full name
                </SettingsLabel>
                <input
                  id="prof-name"
                  className={cn(settingsFieldClass, "mt-1.5")}
                  value={draft.full_name ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, full_name: e.target.value }))}
                />
              </div>
              <div>
                <SettingsLabel htmlFor="prof-phone">Phone</SettingsLabel>
                <input
                  id="prof-phone"
                  className={cn(settingsFieldClass, "mt-1.5")}
                  value={draft.phone ?? ""}
                  onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                />
              </div>
              <div>
                <SettingsLabel htmlFor="prof-tz">Time zone</SettingsLabel>
                <select
                  id="prof-tz"
                  className={cn(settingsSelectClass, "mt-1.5")}
                  value={draft.timezone ?? "Asia/Kolkata"}
                  onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))}
                >
                  {(data?.timezone_options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <SettingsLabel htmlFor="prof-lang">Language</SettingsLabel>
                <select
                  id="prof-lang"
                  className={cn(settingsSelectClass, "mt-1.5 max-w-md")}
                  value={draft.language_code ?? "en-IN"}
                  onChange={(e) => setDraft((d) => ({ ...d, language_code: e.target.value }))}
                >
                  {(data?.language_options ?? []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </SettingsSectionCard>

          <SettingsSectionCard title="Security">
            <ul className="divide-y divide-[#f1f5f9]">
              {(data?.security_rows ?? []).map((row) => {
                const Icon = SEC_ICONS[row.key] ?? Lock;
                const action = row.action_href ? (
                  <Link href={row.action_href} className="text-sm font-medium text-[#64748b] hover:text-[#0f172a]">
                    {row.action_label}
                  </Link>
                ) : (
                  <span className="text-sm text-[#94a3b8]">{row.action_label}</span>
                );
                return (
                  <li key={row.key} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#0f172a]">{row.title}</p>
                      <p className="text-xs text-[#64748b]">{row.description}</p>
                    </div>
                    {row.status_label ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16a34a]">
                        <span className="size-2 rounded-full bg-[#22c55e]" aria-hidden />
                        {row.status_label}
                      </span>
                    ) : null}
                    {action}
                  </li>
                );
              })}
            </ul>
          </SettingsSectionCard>
        </div>
      </div>
    </div>
  );
}