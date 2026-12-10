import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type PaymentsCollectionsPoint = {
  month_key: string;
  month_label: string;
  billed_cents: number;
  collected_cents: number;
  billed_display: string;
  collected_display: string;
};

export type PaymentsMethodSegment = {
  key: string;
  label: string;
  count: number;
  share_percent: number;
  tone: string;
};

export type PaymentsMethodsChart = {
  total_payments: number;
  center_label: string;
  segments: PaymentsMethodSegment[];
};

export type PaymentsTransactionRow = {
  payment_id: string;
  transaction_label: string;
  invoice_id: string | null;
  invoice_number: string | null;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  method_label: string;
  amount_display: string;
  date_display: string;
  status: "success" | "failed" | "pending";
  status_label: string;
  status_tone: "success" | "failed" | "pending" | "muted";
};

export type PaymentsPage = {
  generated_at: string;
  kpis: PlatformKpiCardModel[];
  collections: PaymentsCollectionsPoint[];
  payment_methods: PaymentsMethodsChart;
  transactions: PaymentsTransactionRow[];
  transactions_total: number;
};

export type PaymentsInvoiceOption = {
  value: string;
  label: string;
  invoice_number: string;
  outstanding_cents: number;
  outstanding_display: string;
};

export type PaymentsOfflineRecordForm = {
  invoice_options: PaymentsInvoiceOption[];
  method_options: { value: string; label: string }[];
  default_payment_date: string;
};

export type PaymentsOfflineRecordPayload = {
  invoice_id: string;
  amount_cents: number;
  method: string;
  provider_ref: string;
  payment_date?: string;
};

export type PaymentsOfflineRecordResult = {
  payment_id: string;
  invoice_status: string;
  amount_paid_display: string;
  proof_attached?: boolean;
  proof_file_name?: string | null;
};

export type PaymentsOfflineRecordInput = PaymentsOfflineRecordPayload & {
  proofFile?: File | null;
};