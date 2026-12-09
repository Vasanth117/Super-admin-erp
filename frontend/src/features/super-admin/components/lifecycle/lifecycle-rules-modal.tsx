"use client";

import { X } from "lucide-react";

import { LifecycleRulesPanel } from "@/features/super-admin/components/lifecycle/lifecycle-bottom-panels";
import type { LifecycleRuleRow } from "@/features/super-admin/types/lifecycle-page";

type Props = {
  open: boolean;
  rules: LifecycleRuleRow[];
  onClose: () => void;
};

export function LifecycleRulesModal({ open, rules, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-[480px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-lg font-semibold text-[#0f172a]">Lifecycle rules</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[#64748b]">
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[min(520px,80vh)] overflow-y-auto">
          <LifecycleRulesPanel rules={rules} embedded />
        </div>
      </div>
    </div>
  );
}