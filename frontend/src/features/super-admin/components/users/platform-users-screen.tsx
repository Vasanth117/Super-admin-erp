"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, MoreHorizontal, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  fetchPlatformUserInviteForm,
  fetchPlatformUsersPage,
  reactivatePlatformUser,
  resendPlatformInvitation,
  revokePlatformInvitation,
  revokePlatformUserSessions,
  sendPlatformUserInvite,
  suspendPlatformUser,
} from "@/features/super-admin/api/platform-users-page";
import { avatarColorForKey, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformUsersDeactivateModal } from "@/features/super-admin/components/users/platform-users-deactivate-modal";
import { PlatformUsersInviteModal } from "@/features/super-admin/components/users/platform-users-invite-modal";
import { PlatformUsersRowMenu } from "@/features/super-admin/components/users/platform-users-row-menu";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { platformUserInviteFormKey, platformUsersPageKey } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { PlatformUsersTab, UsersPageUserRow } from "@/features/super-admin/types/platform-users-page";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 20, 50] as const;

function parseTab(value: string | null): PlatformUsersTab {
  if (value === "roles" || value === "invitations") return value;
  return "users";
}

export function PlatformUsersScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const tab = parseTab(searchParams.get("tab"));
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [roleCode, setRoleCode] = useState("");
  const [status, setStatus] = useState("");
  const [limit, setLimit] = useState<(typeof PAGE_SIZES)[number]>(10);
  const [offset, setOffset] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [rowMenu, setRowMenu] = useState<{ row: UsersPageUserRow; anchor: HTMLElement } | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<UsersPageUserRow | null>(null);
  const [feedback, setFeedback] = useState({ open: false, title: "", message: "", tone: "success" as const });

  const invalidateUsers = () => {
    void queryClient.invalidateQueries({ queryKey: ["super-admin", "platform-users-page"] });
  };

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setSearch(searchDraft.trim());
      setOffset(0);
    }, 300);
    return () => window.clearTimeout(handle);
  }, [searchDraft]);

  useEffect(() => {
    setOffset(0);
  }, [tab, roleCode, status]);

  const filters = useMemo(
    () => ({
      tab,
      search: search || undefined,
      role_code: roleCode || undefined,
      status: status || undefined,
      limit,
      offset,
    }),
    [tab, search, roleCode, status, limit, offset],
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: platformUsersPageKey(filters),
    queryFn: () => fetchPlatformUsersPage(filters),
  });

  const inviteFormQuery = useQuery({
    queryKey: platformUserInviteFormKey(),
    queryFn: fetchPlatformUserInviteForm,
    enabled: inviteOpen,
  });

  const inviteMutation = useMutation({
    mutationFn: sendPlatformUserInvite,
    onSuccess: (result) => {
      setInviteOpen(false);
      setFeedback({ open: true, title: "Invitation sent", message: result.message, tone: "success" });
      invalidateUsers();
    },
  });

  const revokeSessionsMutation = useMutation({
    mutationFn: (userId: string) => revokePlatformUserSessions(userId),
    onSuccess: (result) => {
      setFeedback({
        open: true,
        title: "Sessions revoked",
        message: `${result.revoked} session(s) ended for this user.`,
        tone: "success",
      });
      invalidateUsers();
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (userId: string) => reactivatePlatformUser(userId),
    onSuccess: () => {
      setFeedback({ open: true, title: "User reactivated", message: "Access restored for this operator.", tone: "success" });
      invalidateUsers();
    },
  });

  const suspendMutation = useMutation({
    mutationFn: ({ userId, reason, reauth_password }: { userId: string; reason: string; reauth_password: string }) =>
      suspendPlatformUser(userId, { reason, reauth_password }),
    onSuccess: () => {
      setDeactivateTarget(null);
      setFeedback({ open: true, title: "User deactivated", message: "Sessions were revoked and access is blocked.", tone: "success" });
      invalidateUsers();
    },
  });

  const resendInviteMutation = useMutation({
    mutationFn: (invitationId: string) => resendPlatformInvitation(invitationId),
    onSuccess: (result) => {
      setFeedback({ open: true, title: "Invitation resent", message: result.message, tone: "success" });
      invalidateUsers();
    },
  });

  const cancelInviteMutation = useMutation({
    mutationFn: (invitationId: string) => revokePlatformInvitation(invitationId),
    onSuccess: (result) => {
      setFeedback({ open: true, title: "Invitation cancelled", message: result.message, tone: "success" });
      invalidateUsers();
    },
  });

  function setTab(next: PlatformUsersTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "users") params.delete("tab");
    else params.set("tab", next);
    router.push(`/users${params.toString() ? `?${params.toString()}` : ""}`);
  }

  if (isLoading && !data) {
    return <Shimmer className="h-[640px] w-full rounded-xl" />;
  }

  const total = data?.total ?? 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + limit, total);
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="min-w-0 space-y-5">
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
      <PlatformUsersInviteModal
        open={inviteOpen}
        pending={inviteMutation.isPending}
        form={inviteFormQuery.data}
        onClose={() => {
          if (!inviteMutation.isPending) setInviteOpen(false);
        }}
        onSubmit={(payload) => inviteMutation.mutate(payload)}
      />
      {rowMenu ? (
        <PlatformUsersRowMenu
          row={rowMenu.row}
          anchorEl={rowMenu.anchor}
          canManage={Boolean(data?.can_invite)}
          onClose={() => setRowMenu(null)}
          onDeactivate={() => setDeactivateTarget(rowMenu.row)}
          onReactivate={() => {
            if (rowMenu.row.user_id) reactivateMutation.mutate(rowMenu.row.user_id);
          }}
          onRevokeSessions={() => {
            if (rowMenu.row.user_id) revokeSessionsMutation.mutate(rowMenu.row.user_id);
          }}
          onResendInvite={() => {
            if (rowMenu.row.invitation_id) resendInviteMutation.mutate(rowMenu.row.invitation_id);
          }}
          onCancelInvite={() => {
            if (rowMenu.row.invitation_id) cancelInviteMutation.mutate(rowMenu.row.invitation_id);
          }}
        />
      ) : null}
      {deactivateTarget ? (
        <PlatformUsersDeactivateModal
          open
          userName={deactivateTarget.full_name}
          pending={suspendMutation.isPending}
          onClose={() => {
            if (!suspendMutation.isPending) setDeactivateTarget(null);
          }}
          onConfirm={(payload) => {
            if (deactivateTarget.user_id) {
              suspendMutation.mutate({ userId: deactivateTarget.user_id, ...payload });
            }
          }}
        />
      ) : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Platform users</h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Internal staff who can access this console. Every account requires MFA.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
            onClick={() => setTab("roles")}
          >
            Roles &amp; permissions
          </button>
          {data?.can_invite ? (
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d4ed8]"
              onClick={() => setInviteOpen(true)}
            >
              Invite user
            </button>
          ) : null}
        </div>
      </div>

      <div className="border-b border-[#e2e8f0]">
        <nav className="-mb-px flex gap-6">
          {(
            [
              ["users", `Users (${data?.users_count ?? 0})`],
              ["roles", `Roles (${data?.roles_count ?? 0})`],
              ["invitations", `Invitations (${data?.invitations_count ?? 0})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={cn(
                "border-b-2 pb-3 text-sm font-semibold transition-colors",
                tab === key ? "border-[#2563eb] text-[#2563eb]" : "border-transparent text-[#64748b] hover:text-[#334155]",
              )}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      <div className={cn(saShell.card, "overflow-hidden", isFetching && "opacity-90")}>
        {tab === "users" ? (
          <>
            <div className="flex flex-col gap-3 border-b border-[#f1f5f9] p-4 lg:flex-row lg:items-center">
              <label className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  className="h-10 w-full rounded-lg border border-[#e2e8f0] pl-9 pr-3 text-sm"
                  placeholder="Search by name or email…"
                  value={searchDraft}
                  onChange={(e) => setSearchDraft(e.target.value)}
                />
              </label>
              <select
                className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
                value={roleCode}
                onChange={(e) => setRoleCode(e.target.value)}
              >
                <option value="">All roles</option>
                {(data?.filters.role_options ?? []).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <select
                className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                {(data?.filters.status_options ?? []).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <hr className="border-[#f1f5f9]" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#f1f5f9] text-xs font-medium uppercase tracking-wide text-[#94a3b8]">
                    <th className="px-5 py-3">User</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">MFA</th>
                    <th className="px-3 py-3">Last active</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="w-10 px-3 py-3" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {(data?.user_rows ?? []).map((row) => (
                    <tr key={row.user_id ?? row.invitation_id} className="border-b border-[#f8fafc] hover:bg-[#fafbfc]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                            style={{ backgroundColor: avatarColorForKey(row.email) }}
                          >
                            {row.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0f172a]">{row.full_name}</p>
                            <p className="truncate text-xs text-[#64748b]">{row.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <DotPill label={row.role_label} tone="muted" variant="plan" />
                      </td>
                      <td className="px-3 py-3.5">
                        <MfaCell label={row.mfa_label} tone={row.mfa_tone} />
                      </td>
                      <td className="px-3 py-3.5 text-[#64748b]">{row.last_active_display}</td>
                      <td className="px-3 py-3.5">
                        <DotPill label={row.status_label} tone={row.status_tone} />
                      </td>
                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          className="inline-flex size-8 items-center justify-center rounded-lg text-[#94a3b8] hover:bg-[#f1f5f9]"
                          aria-label={`Actions for ${row.full_name}`}
                          aria-expanded={
                            rowMenu?.row.user_id === row.user_id && rowMenu?.row.invitation_id === row.invitation_id
                          }
                          onClick={(e) => {
                            const anchor = e.currentTarget;
                            if (rowMenu?.row.user_id === row.user_id && rowMenu?.row.invitation_id === row.invitation_id) {
                              setRowMenu(null);
                            } else {
                              setRowMenu({ row, anchor });
                            }
                          }}
                        >
                          <MoreHorizontal className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {tab === "roles" ? (
          <ul className="divide-y divide-[#f1f5f9]">
            {(data?.role_rows ?? []).map((role) => (
              <li key={role.role_code}>
                <Link
                  href={`/users/roles/${encodeURIComponent(role.role_code)}`}
                  className="flex flex-col gap-1 px-5 py-4 hover:bg-[#fafbfc] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-[#0f172a]">{role.role_label}</p>
                    <p className="text-sm text-[#64748b]">{role.description}</p>
                  </div>
                  <span className="text-sm font-medium text-[#64748b]">{role.user_count} users</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {tab === "invitations" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#f1f5f9] text-xs font-medium uppercase tracking-wide text-[#94a3b8]">
                  <th className="px-5 py-3">Invitee</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">Expires</th>
                  <th className="px-3 py-3">Sent</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {(data?.invitation_rows ?? []).map((row) => (
                  <tr key={row.invitation_id} className="border-b border-[#f8fafc]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0f172a]">{row.full_name}</p>
                      <p className="text-xs text-[#64748b]">{row.email}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <DotPill label={row.role_label} tone="muted" variant="plan" />
                    </td>
                    <td className="px-3 py-3.5 text-[#64748b]">{row.expires_display}</td>
                    <td className="px-3 py-3.5 text-[#64748b]">{row.sent_display}</td>
                    <td className="px-3 py-3.5">
                      <DotPill label={row.status_label} tone="scheduled" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "users" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] px-5 py-3 text-xs text-[#64748b]">
            <p>
              Showing {pageStart}–{pageEnd} of {total} users
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2">
                Rows per page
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
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-[#e2e8f0] disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <span className="min-w-[4rem] text-center text-sm font-medium text-[#334155]">
                  {currentPage} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={offset + limit >= total}
                  onClick={() => setOffset(offset + limit)}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-[#e2e8f0] disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MfaCell({ label, tone }: { label: string; tone: "enabled" | "pending" | "off" }) {
  const dot =
    tone === "enabled" ? "bg-[#22c55e]" : tone === "pending" ? "bg-[#f59e0b]" : "bg-[#cbd5e1]";
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-[#334155]">
      <span className={`size-2 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
