"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { fetchTenants } from "@/features/super-admin/api/tenants";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PAGE_SIZE = 20;

export function TenantsListScreen() {
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenants({ offset, limit: PAGE_SIZE }),
    queryFn: () => fetchTenants({ limit: PAGE_SIZE, offset }),
  });

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.items;
    return data.items.filter(
      (t) =>
        t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q),
    );
  }, [data?.items, search]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">
          Colleges / tenants
        </h1>
        <p className="mt-2 text-sm text-[#64748b]">
          Manage institutions registered on the platform.
        </p>
      </div>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter current page by name or code…"
        className="h-9 max-w-md"
        aria-label="Filter tenants"
      />
      {!search ? (
        <p className="text-xs text-[#94a3b8]">
          Pagination uses API limit/offset. Server-side search is not on GET /tenants yet.
        </p>
      ) : null}

      {isLoading ? <p className="text-sm text-[#64748b]">Loading tenants…</p> : null}

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load tenants."}
          <Button
            type="button"
            variant="outline"
            className="mt-3 h-8"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </p>
      ) : null}

      {data ? (
        <>
          <div className={`${saShell.card} overflow-hidden`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">College</th>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Domain</th>
                  <th className="px-5 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#64748b]">
                      No tenants to show.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((tenant) => (
                    <tr key={tenant.id} className="hover:bg-[#f8fafc]">
                      <td className="px-5 py-3 font-medium text-[#0f172a]">{tenant.name}</td>
                      <td className="px-5 py-3 text-[#475569]">{tenant.code}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 text-xs font-medium text-[#475569]">
                          {tenant.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[#64748b]">
                        {tenant.primary_domain ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-[#64748b]">
                        {new Date(tenant.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!search && totalPages > 1 ? (
            <div className="flex items-center justify-between text-sm text-[#64748b]">
              <span>
                Page {currentPage} of {totalPages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={offset <= 0}
                  onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={offset + PAGE_SIZE >= data.total}
                  onClick={() => setOffset(offset + PAGE_SIZE)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}