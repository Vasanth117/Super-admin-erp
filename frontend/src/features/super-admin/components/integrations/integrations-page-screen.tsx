"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { fetchIntegrationsPage } from "@/features/super-admin/api/integrations-page";
import { IntegrationCardIcon } from "@/features/super-admin/components/integrations/integration-card-icon";
import { IntegrationConfigureModal } from "@/features/super-admin/components/integrations/integration-configure-modal";
import { IntegrationStatusBadge } from "@/features/super-admin/components/integrations/integration-status-badge";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { integrationsPageKey } from "@/features/super-admin/query-keys";
import type { IntegrationCardRow } from "@/features/super-admin/types/platform-integrations-page";
import { cn } from "@/lib/utils";

export function IntegrationsPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "all";
  const configureCode = searchParams.get("provider") ?? undefined;
  const [pendingProvider, setPendingProvider] = useState<string | undefined>(configureCode);

  const { data, isLoading } = useQuery({
    queryKey: integrationsPageKey(tab),
    queryFn: () => fetchIntegrationsPage(tab),
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    params.delete("provider");
    router.push(`/integrations?${params.toString()}`);
    setPendingProvider(undefined);
  }

  function openConfigure(card: IntegrationCardRow) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("provider", card.provider_code);
    router.push(`/integrations?${params.toString()}`);
    setPendingProvider(card.provider_code);
  }

  function closeConfigure() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("provider");
    const qs = params.toString();
    router.push(qs ? `/integrations?${qs}` : "/integrations");
    setPendingProvider(undefined);
  }

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full min-w-0 rounded-xl" />;

  const drawerCode = configureCode ?? pendingProvider;

  return (
    <div className="min-w-0 w-full max-w-none space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold leading-9 tracking-tight text-[#0f172a]">
          {data?.page_title ?? "Integrations"}
        </h1>
        <p className="mt-1.5 max-w-[706px] text-sm text-[#64748b]">
          {data?.page_subtitle ??
            "Platform-level connections shared by tenants. Credentials are stored encrypted and never shown in full."}
        </p>
      </div>

      <div className="flex w-full flex-wrap gap-1 border-b border-[#e2e8f0]">
        {(data?.tabs ?? []).map((item) => {
          const active = item.tab_key === (data?.active_tab ?? tab);
          return (
            <button
              key={item.tab_key}
              type="button"
              onClick={() => setTab(item.tab_key)}
              className={cn(
                "mb-[-1px] inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13px] transition-colors",
                active
                  ? "border-[#2563eb] font-semibold text-[#2563eb]"
                  : "border-transparent font-medium text-[#64748b] hover:text-[#334155]",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[11px] font-medium leading-none",
                  active ? "bg-[#eff6ff] text-[#2563eb]" : "bg-[#f1f5f9] text-[#64748b]",
                )}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(data?.cards ?? []).map((card) => (
          <article
            key={card.provider_code}
            className="flex min-h-[164px] w-full flex-col gap-3 rounded-xl border border-[#e2e8f0] bg-white p-4"
          >
            <div className="flex items-start gap-2.5">
              <IntegrationCardIcon iconKey={card.icon_key} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0f172a]">{card.name}</p>
                <p className="mt-0.5 text-xs leading-snug text-[#64748b]">{card.subtitle}</p>
              </div>
              <IntegrationStatusBadge label={card.status_label} tone={card.status_tone} />
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {card.metrics.map((metric) => (
                <div key={`${card.provider_code}-${metric.label}`} className="min-w-[42px]">
                  <p className="text-[11px] text-[#94a3b8]">{metric.label}</p>
                  <p className="text-[13px] font-medium text-[#0f172a]">{metric.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-auto flex items-center gap-2 border-t border-[#f1f5f9] pt-2.5 text-xs">
              <p className="min-w-0 flex-1 truncate text-[#64748b]">{card.footer_note || "\u00a0"}</p>
              {card.can_configure ? (
                <button
                  type="button"
                  className="shrink-0 font-medium text-[#2563eb] hover:text-[#1d4ed8]"
                  onClick={() => openConfigure(card)}
                >
                  {card.action_label}
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {drawerCode ? (
        <IntegrationConfigureModal providerCode={drawerCode} onClose={closeConfigure} />
      ) : null}
    </div>
  );
}