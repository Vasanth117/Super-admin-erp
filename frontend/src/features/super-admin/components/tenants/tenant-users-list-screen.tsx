"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { fetchTenantUsersPage } from "@/features/super-admin/api/tenant-users-page";
import { SuperAdminPageBackLink } from "@/features/super-admin/components/layout/super-admin-page-back-link";
import { TenantUsersListTable } from "@/features/super-admin/components/tenants/tenant-users-list-table";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantUsersSegment } from "@/features/super-admin/types/tenant-users-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [20, 50, 100] as const;

const SEGMENT_LABELS: Record<TenantUsersSegment, string> = {
  all: "All accounts",
  students: "Students",
  faculty: "Faculty",
  staff: "Operations staff",
  employees: "Employees",
  admins: "Admins",
  parents: "Parents / guardians",
};

function parseSegment(value: string | null): TenantUsersSegment {
  if (value && value in SEGMENT_LABELS) {
    return value as TenantUsersSegment;
  }
  return "students";
}

export function TenantUsersListScreen({
  tenantId,
  initialSegment,
  collegeName,
}: {
  tenantId: string;
  initialSegment: string | null;
  collegeName?: string | null;
}) {
  const segment = parseSegment(initialSegment);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState<(typeof PAGE_SIZES)[number]>(20);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    setOffset(0);
  }, [segment]);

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
  });

  const total = data?.total ?? 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + limit, total);
  const title = SEGMENT_LABELS[segment];

  return (
    <div className="min-w-0 space-y-4">
      <SuperAdminPageBackLink
        href={`/tenants/${encodeURIComponent(tenantId)}?tab=users`}
        label="Back to college users"
      />

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="flex flex-col gap-3 border-b border-[#f1f5f9] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-[#0f172a]">{title}</h1>
            {collegeName ? <p className="text-sm text-[#64748b]">{collegeName}</p> : null}
          </div>
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, or ID…"
              className="h-10 w-full rounded-lg border border-[#e2e8f0] pl-9 pr-3 text-sm"
            />
          </label>
        </div>

        {isError ? (
          <div className="px-5 py-10 text-center text-sm text-[#64748b]">
            Could not load users.
            <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <TenantUsersListTable rows={data?.rows ?? []} isLoading={isLoading} dimmed={isFetching} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] px-5 py-3 text-xs text-[#64748b]">
              <p>
                Showing {pageStart}–{pageEnd} of {total.toLocaleString()}
              </p>
              <div className="flex items-center gap-2">
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value) as (typeof PAGE_SIZES)[number]);
                    setOffset(0);
                  }}
                  className="h-8 rounded-md border border-[#e2e8f0] px-2"
                >
                  {PAGE_SIZES.map((n) => (
                    <option key={n} value={n}>
                      {n} rows
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-2 text-xs"
                  disabled={offset <= 0}
                  onClick={() => setOffset((o) => Math.max(0, o - limit))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-2 text-xs"
                  disabled={offset + limit >= total}
                  onClick={() => setOffset((o) => o + limit)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}