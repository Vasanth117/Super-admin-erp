import type {
  BillingGenerateForm,
  BillingInvoiceDetail,
  BillingManualCreatePayload,
  BillingManualCreateResult,
  BillingPage,
  BillingPageQuery,
  BillingRecordPaymentPayload,
  BillingVoidPayload,
  BillingVoidResult,
} from "@/features/super-admin/types/billing-page";
import { applyAuthHeaders } from "@/lib/api/auth-headers";
import { apiRequest } from "@/lib/api/client";
import { apiBaseUrl } from "@/lib/env";

function billingPageQueryString(query: BillingPageQuery = {}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.tab && query.tab !== "all") params.set("tab", query.tab);
  if (query.plan_code) params.set("plan_code", query.plan_code);
  if (query.date_range) params.set("date_range", query.date_range);
  if (query.limit != null) params.set("limit", String(query.limit));
  if (query.offset != null) params.set("offset", String(query.offset));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchBillingPage(query: BillingPageQuery = {}): Promise<BillingPage> {
  return apiRequest<BillingPage>(`/platform/commerce/invoices/page${billingPageQueryString(query)}`);
}

export async function fetchBillingGenerateForm(): Promise<BillingGenerateForm> {
  return apiRequest<BillingGenerateForm>("/platform/commerce/invoices/generate/form");
}

export async function createManualInvoice(payload: BillingManualCreatePayload): Promise<BillingManualCreateResult> {
  return apiRequest<BillingManualCreateResult>("/platform/commerce/invoices/manual", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchInvoiceDetailPage(invoiceId: string): Promise<BillingInvoiceDetail> {
  return apiRequest<BillingInvoiceDetail>(
    `/platform/commerce/invoices/${encodeURIComponent(invoiceId)}/page`,
  );
}

export async function voidInvoice(invoiceId: string, payload: BillingVoidPayload): Promise<BillingVoidResult> {
  return apiRequest<BillingVoidResult>(`/platform/commerce/invoices/${encodeURIComponent(invoiceId)}/void`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function recordInvoicePayment(
  invoiceId: string,
  payload: BillingRecordPaymentPayload,
): Promise<{ payment_id: string; invoice_status: string; amount_paid_display: string }> {
  return apiRequest(`/platform/commerce/invoices/${encodeURIComponent(invoiceId)}/record-payment`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function resendInvoice(invoiceId: string): Promise<void> {
  await apiRequest(`/platform/commerce/invoices/${encodeURIComponent(invoiceId)}/resend`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function fetchInvoicePdfBlob(invoiceId: string, inlinePreview = false): Promise<Blob> {
  const headers = new Headers();
  applyAuthHeaders(headers);
  const qs = inlinePreview ? "?inline=true" : "";
  const res = await fetch(
    `${apiBaseUrl()}/platform/commerce/invoices/${encodeURIComponent(invoiceId)}/pdf${qs}`,
    { method: "GET", headers, credentials: "include" },
  );
  if (!res.ok) {
    throw new Error(`Could not load PDF (${res.status})`);
  }
  return res.blob();
}