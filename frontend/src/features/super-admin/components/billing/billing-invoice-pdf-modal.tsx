"use client";

import { Download, ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";

import { fetchInvoicePdfBlob } from "@/features/super-admin/api/billing-page";

type Props = {
  open: boolean;
  invoiceId: string;
  invoiceNumber: string;
  onClose: () => void;
};

export function BillingInvoicePdfModal({ open, invoiceId, invoiceNumber, onClose }: Props) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setError(null);
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        setPdfUrl(null);
      }
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void fetchInvoicePdfBlob(invoiceId, true)
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load PDF preview");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, invoiceId]);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  if (!open) return null;

  const filename = `${invoiceNumber.replace(/\//g, "-")}.pdf`;

  async function handleDownload() {
    try {
      const blob = await fetchInvoicePdfBlob(invoiceId, false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    }
  }

  function openNewTab() {
    if (pdfUrl) window.open(pdfUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/50 backdrop-blur-[2px]"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invoice-pdf-title"
        className="relative flex max-h-[min(92vh,880px)] w-full max-w-[900px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#f1f5f9] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="invoice-pdf-title"
              className="flex items-center gap-2 text-lg font-semibold text-[#0f172a]"
            >
              <Download className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
              Download invoice
            </h2>
            <p className="mt-0.5 truncate text-sm text-[#64748b]">{invoiceNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-[420px] flex-1 bg-[#f1f5f9] p-4">
          {loading ? (
            <p className="flex h-full items-center justify-center text-sm text-[#64748b]">Loading preview…</p>
          ) : null}
          {error ? (
            <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">{error}</p>
          ) : null}
          {!loading && !error && pdfUrl ? (
            <iframe
              title={`PDF preview ${invoiceNumber}`}
              src={pdfUrl}
              className="h-[min(68vh,640px)] w-full rounded-lg border border-[#e2e8f0] bg-white shadow-sm"
            />
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#f1f5f9] px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={openNewTab}
            disabled={!pdfUrl}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] disabled:opacity-50"
          >
            <ExternalLink className="size-4" />
            Open in new tab
          </button>
          <button
            type="button"
            onClick={() => void handleDownload()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            <Download className="size-4" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}