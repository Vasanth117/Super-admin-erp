"use client";

import { Ban, Banknote, Download, Eye, Mail } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";

import type { BillingInvoiceRow } from "@/features/super-admin/types/billing-page";
import { cn } from "@/lib/utils";

const MENU_WIDTH = 220;

type RowActionFlags = {
  can_download: boolean;
  can_resend: boolean;
  can_record_payment: boolean;
  can_void: boolean;
};

export function billingRowActionFlags(row: BillingInvoiceRow): RowActionFlags {
  const voided = row.status === "void" || row.status === "cancelled";
  const paid = row.status === "paid";
  const draft = row.status === "draft";
  return {
    can_download: !draft,
    can_resend: !draft && !voided,
    can_record_payment: !paid && !voided && !draft,
    can_void: !paid && !voided && !draft,
  };
}

type Props = {
  row: BillingInvoiceRow;
  anchorEl: HTMLElement;
  onClose: () => void;
  onDownload: () => void;
  onResend: () => void;
  onRecordPayment: () => void;
  onVoid: () => void;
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
      role="menuitem"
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
  disabled,
  destructive,
  onClick,
}: {
  icon: typeof Eye;
  label: string;
  disabled?: boolean;
  destructive?: boolean;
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

export function BillingInvoiceRowMenu({
  row,
  anchorEl,
  onClose,
  onDownload,
  onResend,
  onRecordPayment,
  onVoid,
}: Props) {
  const flags = billingRowActionFlags(row);
  const itemCount =
    1 +
    (flags.can_download ? 1 : 0) +
    (flags.can_resend ? 1 : 0) +
    (flags.can_record_payment ? 1 : 0) +
    (flags.can_void ? 1 : 0);
  const menuHeight = 8 + itemCount * 36 + (flags.can_void ? 9 : 0);

  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const detailHref = `/billing/${encodeURIComponent(row.invoice_id)}`;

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
        aria-label={`Actions for ${row.invoice_number}`}
        className="fixed z-[101] rounded-lg border border-[#e8ecf2] bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
      >
        <MenuLink href={detailHref} icon={Eye} label="View invoice" onNavigate={onClose} />
        {flags.can_download ? (
          <MenuButton
            icon={Download}
            label="Download invoice"
            onClick={() => {
              onDownload();
              onClose();
            }}
          />
        ) : null}
        {flags.can_resend ? (
          <MenuButton
            icon={Mail}
            label="Resend email"
            onClick={() => {
              onResend();
              onClose();
            }}
          />
        ) : null}
        {flags.can_record_payment ? (
          <MenuButton
            icon={Banknote}
            label="Record payment"
            onClick={() => {
              onRecordPayment();
              onClose();
            }}
          />
        ) : null}
        {flags.can_void ? (
          <>
            <div className="my-1 border-t border-[#f1f5f9]" role="separator" />
            <MenuButton
              icon={Ban}
              label="Void invoice"
              destructive
              onClick={() => {
                onVoid();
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