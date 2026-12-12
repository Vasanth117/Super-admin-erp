"use client";

import {
  Circle,
  Eye,
  Layers,
  Pause,
  Pencil,
  Puzzle,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

const MENU_WIDTH = 228;
const MENU_ESTIMATE_HEIGHT = 340;

type TenantsRowActionsMenuProps = {
  tenantId: string;
  anchorEl: HTMLElement;
  onClose: () => void;
  onSuspend: () => void;
  onArchive: () => void;
};

function MenuLink({
  href,
  icon: Icon,
  label,
  onNavigate,
}: {
  href: string;
  icon: typeof Eye;
  label: string;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] font-medium text-[#334155] hover:bg-[#f1f5f9]"
    >
      <Icon className="size-4 shrink-0 text-[#64748b]" strokeWidth={1.75} aria-hidden />
      {label}
    </Link>
  );
}

function MenuButton({
  icon: Icon,
  label,
  destructive,
  onClick,
}: {
  icon: typeof Eye;
  label: string;
  destructive?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] font-medium hover:bg-[#f1f5f9]",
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

function computeMenuPosition(anchorEl: HTMLElement): { top: number; left: number } {
  const rect = anchorEl.getBoundingClientRect();
  const margin = 8;
  let left = rect.right - MENU_WIDTH;
  left = Math.max(margin, Math.min(left, window.innerWidth - MENU_WIDTH - margin));

  let top = rect.bottom + 6;
  if (top + MENU_ESTIMATE_HEIGHT > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - MENU_ESTIMATE_HEIGHT - 6);
  }

  return { top, left };
}

export function TenantsRowActionsMenu({
  tenantId,
  anchorEl,
  onClose,
  onSuspend,
  onArchive,
}: TenantsRowActionsMenuProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const base = `/tenants/${tenantId}`;

  useLayoutEffect(() => {
    const update = () => setPosition(computeMenuPosition(anchorEl));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorEl]);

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
        className="fixed z-[101] min-w-[228px] rounded-lg border border-[#e8ecf2] bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
      >
        <MenuLink href={base} icon={Eye} label="View details" onNavigate={onClose} />
        <MenuLink
          href={`${base}?tab=overview&edit=1`}
          icon={Pencil}
          label="Edit college"
          onNavigate={onClose}
        />
        <MenuLink href={`${base}?tab=subscription`} icon={Layers} label="Change plan" onNavigate={onClose} />
        <MenuLink href={`${base}?tab=modules`} icon={Puzzle} label="Manage modules" onNavigate={onClose} />
        <MenuLink
          href={`/support-access/request?tenant_id=${encodeURIComponent(tenantId)}`}
          icon={Shield}
          label="Request support access"
          onNavigate={onClose}
        />
        <div className="my-1 border-t border-[#f1f5f9]" role="separator" />
        <MenuButton
          icon={Pause}
          label="Suspend tenant"
          destructive
          onClick={() => {
            onSuspend();
            onClose();
          }}
        />
        <MenuButton
          icon={Circle}
          label="Archive tenant"
          destructive
          onClick={() => {
            onArchive();
            onClose();
          }}
        />
      </div>
    </>,
    document.body,
  );
}