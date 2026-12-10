"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  open: boolean;
  title: string;
  message: string;
  tone: "success" | "error";
  primaryLabel?: string;
  onPrimary?: () => void;
  onClose: () => void;
};

export function PlatformFeedbackModal({
  open,
  title,
  message,
  tone,
  primaryLabel,
  onPrimary,
  onClose,
}: Props) {
  const router = useRouter();

  if (!open) return null;

  const icon =
    tone === "success" ? (
      <CheckCircle2 className="size-5 text-[#16a34a]" aria-hidden />
    ) : (
      <XCircle className="size-5 text-[#dc2626]" aria-hidden />
    );
  const iconWrapClass =
    tone === "success"
      ? "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f0fdf4]"
      : "flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fef2f2]";

  const defaultPrimary = tone === "success" ? "Done" : "Try again";
  const label = primaryLabel ?? defaultPrimary;

  function handlePrimary() {
    if (onPrimary) {
      onPrimary();
      return;
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="platform-feedback-title"
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className={iconWrapClass}>{icon}</span>
            <h2 id="platform-feedback-title" className="text-[17px] font-semibold leading-snug text-[#0f172a]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <p className="px-6 py-4 text-sm leading-relaxed text-[#475569]">{message}</p>
        <div className="flex flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              if (label === "Sign in") {
                onClose();
                router.push("/login");
                return;
              }
              handlePrimary();
            }}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}