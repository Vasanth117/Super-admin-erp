import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type ContractsViewMode = "month" | "list";
export type ContractEventTone = "danger" | "warning" | "info" | "neutral";
export type ContractRiskTone = "at_risk" | "overdue" | "on_track";

export type ContractsCalendarEvent = {
  contract_id: string | null;
  tenant_id: string | null;
  label: string;
  tone: ContractEventTone;
  event_kind: string;
};

export type ContractsCalendarCell = {
  day: number | null;
  iso_date: string | null;
  is_today: boolean;
  events: ContractsCalendarEvent[];
};

export type ContractsAtRiskRow = {
  contract_id: string;
  tenant_id: string | null;
  college_name: string;
  college_initials: string;
  subtitle: string;
  value_display: string;
  status_label: string;
  status_tone: ContractRiskTone;
  renews_display: string | null;
};

export type ContractsRenewalListRow = {
  contract_id: string;
  tenant_id: string | null;
  college_name: string;
  college_initials: string;
  contract_number: string;
  renews_display: string;
  value_display: string;
  status_label: string;
  status_tone: string;
};

export type ContractsCalendarBlock = {
  year: number;
  month: number;
  month_label: string;
  weekday_labels: string[];
  weeks: ContractsCalendarCell[][];
};

export type ContractsPage = {
  kpis: PlatformKpiCardModel[];
  view: ContractsViewMode;
  calendar: ContractsCalendarBlock;
  at_risk: ContractsAtRiskRow[];
  list_rows: ContractsRenewalListRow[];
};

export type ContractDetailKv = {
  key: string;
  label: string;
  display_value: string;
  kind: "text" | "toggle";
  toggle_on?: boolean | null;
};

export type ContractDocumentRow = {
  document_id: string;
  file_name: string;
  download_url?: string | null;
};

export type ContractHistoryItem = {
  event_id: string;
  title: string;
  subtitle: string | null;
  occurred_display: string;
  dot_tone: "success" | "info" | "primary" | "muted";
};

export type ContractDetailPage = {
  contract_id: string;
  contract_number: string;
  college_name: string;
  tenant_id: string | null;
  status_label: string;
  status_tone: string;
  renews_in_days: number | null;
  renews_badge_label: string | null;
  terms: ContractDetailKv[];
  documents: ContractDocumentRow[];
  history: ContractHistoryItem[];
  can_download_pdf: boolean;
  can_add_amendment: boolean;
  can_start_renewal: boolean;
  can_toggle_auto_renew: boolean;
};

export type ContractAutoRenewResult = {
  auto_renew: boolean;
  message: string;
};

export type ContractStartRenewalResult = {
  message: string;
  renewal_invoice_id: string | null;
};

export type ContractsTenantOption = {
  value: string;
  label: string;
};

export type ContractsCreateQuotationOption = {
  quotation_id: string;
  quotation_number: string;
  lead_id: string;
  institution_name: string;
  plan_label: string;
  contract_months: number;
  value_display: string;
  status_label: string;
  suggested_tenant_id: string | null;
};

export type ContractsCreateForm = {
  quotations: ContractsCreateQuotationOption[];
  tenant_options: ContractsTenantOption[];
};

export type ContractsCreatePayload = {
  quotation_id: string;
  tenant_id: string | null;
};

export type ContractsCreateResult = {
  contract_id: string;
  contract_number: string;
};