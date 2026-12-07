"use client";

import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import { fetchTenantUsersPage } from "@/features/super-admin/api/tenant-users-page";
import { TenantUsersListTable } from "@/features/super-admin/components/tenants/tenant-users-list-table";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantUsersGroupRow, TenantUsersSegment } from "@/features/super-admin/types/tenant-users-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [20, 50, 100] as const;

export function TenantUsersListDialog({
  open,
  tenantId,
  group,
  onClose,
}: {
  open: boolean;
  tenantId: string;
  group: TenantUsersGroupRow | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState<(typeof PAGE_SIZES)[number]>(20);
  const [offset, setOffset] = useState(0);

  const segment: TenantUsersSegment = group?.segment ?? "all";

  useEffect(() => {
    if (!open) return;
    setSearchInput("");
    setSearch("");
    setOffset(0);
    setLimit(20);
  }, [open, group?.key]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setOffset(0);
    }, 300);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  const filters = useMemo(
    () => ({ limit, offset, segment, search: search || undefined }),
    [limit, offset, segment, search],
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: superAdminQueryKeys.tenantUsersPage(tenantId, filters),
    queryFn: () => fetchTenantUsersPage(tenantId, filters),
    enabled: open && Boolean(group),
    placeholderData: (prev) => prev,
  });

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, handleKeyDown]);

  if (!open || !group) return null;

  const total = data?.total ?? group.count;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + limit, total);
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  const fullPageHref = `/tenants/${encodeURIComponent(tenantId)}/users?segment=${encodeURIComponent(segment)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/50"
        aria-label="Close user list"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          saShell.card,
          "relative z-10 flex max-h-[min(90vh,820px)] w-full max-w-5xl flex-col shadow-xl",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-[#0f172a]">
              {group.label}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">{group.description}</p>
            <p className="mt-1 text-sm font-medium tabular-nums text-[#334155]">
              {group.display_count} accounts
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={fullPageHref}
              className="text-xs font-medium text-[#2563eb] hover:underline"
              onClick={onClose}
            >
              Open full page
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <X className="size-4" aria-hidden />
              <span className="sr-only">Close</span>
            </button>
          </div>
        </div>

        <div className="border-b border-[#f1f5f9] px-5 py-3">
          <label className="relative block">
            <span className="sr-only">Search in this group</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]"
              aria-hidden
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, or ID…"
              className="h-9 w-full max-w-md rounded-lg border border-[#e2e8f0] bg-white py-2 pl-9 pr-3 text-sm"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {isError ? (
            <div className="px-5 py-10 text-center text-sm text-[#64748b]">
              Could not load list.
              {error instanceof Error ? <span className="mt-1 block text-xs">{error.message}</span> : null}
              <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : (
            <TenantUsersListTable rows={data?.rows ?? []} isLoading={isLoading} dimmed={isFetching} />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] px-5 py-3 text-xs text-[#64748b]">
          <p>
            Showing {pageStart}–{pageEnd} of {total.toLocaleString()}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2">
              <span>Rows</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value) as (typeof PAGE_SIZES)[number]);
                  setOffset(0);
                }}
                className="h-8 rounded-md border border-[#e2e8f0] bg-white px-2 text-xs"
              >
                {PAGE_SIZES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <Button
              type="button"
              variant="outline"
              className="h-8 px-2 text-xs"
              disabled={!canPrev}
              onClick={() => setOffset((o) => Math.max(0, o - limit))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-8 px-2 text-xs"
              disabled={!canNext}
              onClick={() => setOffset((o) => o + limit)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}