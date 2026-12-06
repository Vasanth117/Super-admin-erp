"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";

import type { ModuleAdoptionRow } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";
const CARD_PREVIEW_LIMIT = 6;

function ModuleAdoptionBar({ row }: { row: ModuleAdoptionRow }) {
  const barColor = row.bar_tone === "accent" ? "bg-[#7c3aed]" : "bg-[#2563eb]";
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_2.5rem] items-center gap-3">
      <span className="truncate text-sm text-[#334155]">{row.label}</span>
      <div className="h-2 min-w-0 overflow-hidden rounded-full bg-[#f1f5f9]">
        <div
          className={cn("h-full rounded-full", barColor)}
          style={{ width: `${Math.min(100, row.adoption_pct)}%` }}
        />
      </div>
      <span className="text-right text-sm font-semibold tabular-nums text-[#0f172a]">
        {row.adoption_pct}%
      </span>
    </li>
  );
}

function ModuleAdoptionList({ rows }: { rows: ModuleAdoptionRow[] }) {
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <ModuleAdoptionBar key={row.module_code} row={row} />
      ))}
    </ul>
  );
}

function ModuleAdoptionDialog({
  open,
  onClose,
  rows,
}: {
  open: boolean;
  onClose: () => void;
  rows: ModuleAdoptionRow[];
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/40"
        aria-label="Close module adoption dialog"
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
          "relative z-10 flex max-h-[min(640px,90vh)] w-full max-w-lg flex-col shadow-xl",
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
          <div>
            <h2 id={titleId} className="text-[15px] font-semibold text-[#0f172a]">
              Module adoption
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              % of active tenants with module enabled
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            <X className="size-4" aria-hidden />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">
          <ModuleAdoptionList rows={rows} />
        </div>
      </div>
    </div>
  );
}

export function DashboardModuleAdoption({
  rows = [],
}: {
  rows?: ModuleAdoptionRow[] | null;
}) {
  const items = rows ?? [];
  const [dialogOpen, setDialogOpen] = useState(false);
  const preview = items.slice(0, CARD_PREVIEW_LIMIT);
  const hasMore = items.length > CARD_PREVIEW_LIMIT;

  return (
    <>
      <div className={cn(saShell.card, "flex h-full flex-col")}>
        <div className="flex items-start justify-between gap-2 border-b border-[#f1f5f9] px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-[#0f172a]">Module adoption</h2>
            <p className="mt-0.5 text-xs text-[#64748b]">
              % of active tenants with module enabled
            </p>
          </div>
          {hasMore ? (
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="shrink-0 text-xs font-medium text-[#2563eb] hover:underline"
            >
              View all
            </button>
          ) : null}
        </div>
        <div className="flex-1 px-5 py-4">
          {items.length === 0 ? (
            <p className="text-sm text-[#64748b]">No module entitlements recorded yet.</p>
          ) : (
            <ModuleAdoptionList rows={preview} />
          )}
        </div>
      </div>
      <ModuleAdoptionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        rows={items}
      />
    </>
  );
}