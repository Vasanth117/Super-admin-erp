import type {
  PaymentsOfflineRecordForm,
  PaymentsOfflineRecordPayload,
  PaymentsOfflineRecordResult,
  PaymentsPage,
} from "@/features/super-admin/types/payments-page";
import { apiRequest } from "@/lib/api/client";
import { apiBaseUrl } from "@/lib/env";

export async function fetchPaymentsPage(limit = 20): Promise<PaymentsPage> {
  const qs = limit !== 20 ? `?limit=${encodeURIComponent(String(limit))}` : "";
  return apiRequest<PaymentsPage>(`/platform/commerce/payments/page${qs}`);
}

export async function fetchPaymentsOfflineForm(): Promise<PaymentsOfflineRecordForm> {
  return apiRequest<PaymentsOfflineRecordForm>("/platform/commerce/payments/offline-record/form");
}

export async function recordOfflinePayment(
  payload: PaymentsOfflineRecordPayload & { proofFile?: File | null },
): Promise<PaymentsOfflineRecordResult> {
  const form = new FormData();
  form.set("invoice_id", payload.invoice_id);
  form.set("amount_cents", String(payload.amount_cents));
  form.set("method", payload.method);
  form.set("provider_ref", payload.provider_ref);
  if (payload.payment_date) form.set("payment_date", payload.payment_date);
  if (payload.proofFile) form.set("proof", payload.proofFile, payload.proofFile.name);

  return apiRequest<PaymentsOfflineRecordResult>("/platform/commerce/payments/offline-record", {
    method: "POST",
    rawBody: form,
  });
}

export function paymentProofDownloadUrl(paymentId: string): string {
  return `${apiBaseUrl()}/platform/commerce/payments/${encodeURIComponent(paymentId)}/proof`;
}