"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { fetchDemoPage } from "@/features/super-admin/api/demo-page";
import { CreateDemoTenantDrawer } from "@/features/super-admin/components/demo/create-demo-tenant-drawer";
import { CommanderAvatar, StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { DemoPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import {
  PageHeaderStatusPill,
  PlatformPageHeader,
} from "@/features/super-admin/components/shared/platform-page-header";
import { demoPageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEMO_AVATAR_BG: Record<string, string> = {
  teal: "bg-[#0f766e]",
  blue: "bg-[#2563eb]",
  violet: "bg-[#7c3aed]",
  emerald: "bg-[#059669]",
  amber: "bg-[#d97706]",
  rose: "bg-[#e11d48]",
};

function DemoTenantCell({
  row,
}: {
  row: import("@/features/super-admin/types/platform-demo-page").DemoTenantRow;
}) {
  const bg = DEMO_AVATAR_BG[row.demo_tone] ?? DEMO_AVATAR_BG.blue;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white",
          bg,
        )}
      >
        {row.demo_initials}
      </span>
      <span className="min-w-0">
        <p className="truncate font-medium text-[#0f172a]">{row.demo_name}</p>
        <p className="truncate font-mono text-xs text-[#64748b]">{row.host_label}</p>
      </span>
    </div>
  );
}

export function DemoPageScreen() {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: demoPageKey(),
    queryFn: fetchDemoPage,
    meta: { suppressErrorModal: true },
  });


  if (isLoading && !data) return <DemoPageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Demo mode</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const headers = data?.table_headers ?? [];
  const actionHeader = headers[headers.length - 1] === "" ? headers.slice(0, -1) : headers;

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      {drawerOpen ? (
        <CreateDemoTenantDrawer
          onClose={() => setDrawerOpen(false)}
          onCreated={(page) => {
            queryClient.setQueryData(demoPageKey(), page);
            void queryClient.invalidateQueries({ queryKey: demoPageKey() });
          }}
        />
      ) : null}

      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Demo mode"}
        subtitle={data?.page_subtitle}
        badge={
          <PageHeaderStatusPill dotClassName="bg-[#22c55e]">
            {data?.environment_badge ?? "DEMO environment"}
          </PageHeaderStatusPill>
        }
        actions={
          data?.can_manage ? (
            <Button
              type="button"
              className={helpdeskPrimaryButtonClass}
              onClick={() => setDrawerOpen(true)}
            >
              Create demo tenant
            </Button>
          ) : null
        }
      />

      <div className="flex gap-3 rounded-xl border border-[#ddd6fe] bg-[#f5f3ff] p-4">
        <RefreshCw className="size-5 shrink-0 text-[#7c3aed]" aria-hidden />
        <div className="text-sm">
          <p className="font-semibold text-[#6d28d9]">{data?.banner.title}</p>
          <p className="mt-1 text-[#5b21b6]/90">{data?.banner.body}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              {actionHeader.map((header) => (
                <th key={header} className="px-4 py-3">
                  {header}
                </th>
              ))}
              <th className="px-4 py-3 w-10" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {(data?.demo_rows ?? []).length === 0 ? (
              <tr>
                <td colSpan={actionHeader.length + 1} className="px-4 py-12 text-center text-[#64748b]">
                  No demo tenants yet. Create one for sales or expo showcases.
                </td>
              </tr>
            ) : (
              (data?.demo_rows ?? []).map((row) => (
                <tr key={row.demo_id} className="border-b border-[#f8fafc] hover:bg-[#fafbfc]">
                  <td className="px-4 py-3.5">
                    {row.tenant_href ? (
                      <Link href={row.tenant_href} className="block min-w-0 rounded-md outline-offset-2">
                        <DemoTenantCell row={row} />
                      </Link>
                    ) : (
                      <DemoTenantCell row={row} />
                    )}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3.5 text-[#334155]">{row.prepared_for_label}</td>
                  <td className="max-w-[180px] truncate px-4 py-3.5 text-[#64748b]">{row.dataset_label}</td>
                  <td className="px-4 py-3.5">
                    <CommanderAvatar
                      initials={row.owner_initials}
                      tone={row.owner_tone}
                      name={row.owner_name}
                    />
                  </td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.expires_label}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={row.status_label} tone={row.status_tone} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {row.tenant_href ? (
                      <Link
                        href={row.tenant_href}
                        className="inline-flex rounded-lg p-2 text-[#64748b] hover:bg-[#f1f5f9]"
                        aria-label="Open demo tenant"
                      >
                        <MoreHorizontal className="size-5" />
                      </Link>
                    ) : (
                      <span className="inline-flex p-2 text-[#cbd5e1]">
                        <MoreHorizontal className="size-5" />
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}