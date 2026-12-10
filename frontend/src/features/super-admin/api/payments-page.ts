import type {
  PaymentsOfflineRecordForm,
  PaymentsOfflineRecordPayload,
  PaymentsOfflineRecordResult,
  PaymentsPage,
} from "@/features/super-admin/types/payments-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchPaymentsPage(limit = 20): Promise<PaymentsPage> {
  const qs = limit !== 20 ? `?limit=${encodeURIComponent(String(limit))}` : "";
  return apiRequest<PaymentsPage>(`/platform/commerce/payments/page${qs}`);
}

export async function fetchPaymentsOfflineForm(): Promise<PaymentsOfflineRecordForm> {
  return apiRequest<PaymentsOfflineRecordForm>("/platform/commerce/payments/offline-record/form");
}

export async function recordOfflinePayment(
  payload: PaymentsOfflineRecordPayload,
): Promise<PaymentsOfflineRecordResult> {
  return apiRequest<PaymentsOfflineRecordResult>("/platform/commerce/payments/offline-record", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}