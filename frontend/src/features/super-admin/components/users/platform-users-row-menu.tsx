"use client";

import { Ban, LogOut, Mail, RotateCcw, Shield, UserX } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

import type { UsersPageUserRow } from "@/features/super-admin/types/platform-users-page";
import { cn } from "@/lib/utils";

const MENU_WIDTH = 224;

type Props = {
  row: UsersPageUserRow;
  anchorEl: HTMLElement;
  canManage: boolean;
  onClose: () => void;
  onDeactivate: () => void;
  onReactivate: () => void;
  onRevokeSessions: () => void;
  onResendInvite: () => void;
  onCancelInvite: () => void;
};

function computeMenuPosition(anchorEl: HTMLElement, menuHeight: number): { top: number; left: number } {
  const rect = anchorEl.getBoundingClientRect();
  const margin = 8;
  let left = rect.right - MENU_WIDTH;
  left = Math.max(margin, Math.min(left, window.innerWidth - MENU_WIDTH - margin));
  let top = rect.bottom + 6;
  if (top + menuHeight > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - menuHeight - 6);
  }
  return { top, left };
}

function MenuButton({
  icon: Icon,
  label,
  destructive,
  disabled,
  onClick,
}: {
  icon: typeof Shield;
  label: string;
  destructive?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] font-medium hover:bg-[#f1f5f9] disabled:cursor-not-allowed disabled:opacity-45",
        destructive ? "text-[#dc2626]" : "text-[#334155]",
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", destructive ? "text-[#dc2626]" : "text-[#64748b]")}
        strokeWidth={1.75}
        aria-hidden
      />
      {label}
    </button>
  );
}

export function PlatformUsersRowMenu({
  row,
  anchorEl,
  canManage,
  onClose,
  onDeactivate,
  onReactivate,
  onRevokeSessions,
  onResendInvite,
  onCancelInvite,
}: Props) {
  const isInvite = Boolean(row.invitation_id && !row.user_id);
  const isDeactivated = row.status_tone === "deactivated";
  const isInvited = row.status_tone === "invited";

  let itemCount = 0;
  if (!canManage) itemCount = 1;
  else if (isInvite) itemCount = 2;
  else if (isDeactivated) itemCount = 2;
  else itemCount = 4;

  const menuHeight = 8 + itemCount * 36 + (canManage && !isInvite && !isDeactivated ? 9 : 0);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const roleHref = `/users/roles/${encodeURIComponent(row.role_code)}`;

  useLayoutEffect(() => {
    const update = () => setPosition(computeMenuPosition(anchorEl, menuHeight));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorEl, menuHeight]);

  if (typeof document === "undefined" || !position) {
    return null;
  }

  return createPortal(
    <>
      <button
        type="button"
        className="fixed inset-0 z-[100] cursor-default bg-transparent"
        aria-label="Close menu"
        onClick={onClose}
      />
      <div
        role="menu"
        aria-label={`Actions for ${row.full_name}`}
        className="fixed z-[101] rounded-lg border border-[#e8ecf2] bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
      >
        <Link
          href={roleHref}
          role="menuitem"
          onClick={onClose}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] font-medium text-[#334155] hover:bg-[#f1f5f9]"
        >
          <Shield className="size-4 shrink-0 text-[#64748b]" strokeWidth={1.75} aria-hidden />
          View role permissions
        </Link>

        {canManage && isInvited && row.invitation_id ? (
          <>
            <MenuButton
              icon={Mail}
              label="Resend invitation"
              onClick={() => {
                onResendInvite();
                onClose();
              }}
            />
            <MenuButton
              icon={UserX}
              label="Cancel invitation"
              destructive
              onClick={() => {
                onCancelInvite();
                onClose();
              }}
            />
          </>
        ) : null}

        {canManage && !isInvite && isDeactivated && row.user_id ? (
          <MenuButton
            icon={RotateCcw}
            label="Reactivate user"
            onClick={() => {
              onReactivate();
              onClose();
            }}
          />
        ) : null}

        {canManage && !isInvite && !isDeactivated && row.user_id ? (
          <>
            <MenuButton
              icon={LogOut}
              label="Revoke all sessions"
              onClick={() => {
                onRevokeSessions();
                onClose();
              }}
            />
            <div className="my-1 border-t border-[#f1f5f9]" role="separator" />
            <MenuButton
              icon={Ban}
              label="Deactivate user"
              destructive
              onClick={() => {
                onDeactivate();
                onClose();
              }}
            />
          </>
        ) : null}
      </div>
    </>,
    document.body,
  );
}