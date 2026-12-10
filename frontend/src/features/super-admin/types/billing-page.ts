export type BillingInvoiceTabKey = "all" | "draft" | "issued" | "overdue" | "paid" | "void";

export type BillingFilterOption = { value: string; label: string };

export type BillingPageKpi = {
  key: string;
  label: string;
  display_value: string;
  icon_key: string;
  trend_label?: string | null;
  trend_direction?: "up" | "down" | "neutral" | null;
  trend_tone?: "positive" | "negative" | "muted" | null;
};

export type BillingTabCount = {
  key: BillingInvoiceTabKey;
  label: string;
  count: number;
};

export type BillingInvoiceRow = {
  invoice_id: string;
  invoice_number: string;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  plan_label: string | null;
  issued_display: string;
  amount_display: string;
  status: string;
  status_label: string;
  status_tone: "draft" | "issued" | "overdue" | "paid" | "void" | "muted";
};

export type BillingPageFilters = {
  status_options: BillingFilterOption[];
  plan_options: BillingFilterOption[];
  date_range_options: BillingFilterOption[];
};

export type BillingPage = {
  generated_at: string;
  need_action_count: number;
  kpis: BillingPageKpi[];
  tabs: BillingTabCount[];
  rows: BillingInvoiceRow[];
  total: number;
  limit: number;
  offset: number;
  filters: BillingPageFilters;
};

export type BillingPageQuery = {
  search?: string;
  tab?: BillingInvoiceTabKey;
  plan_code?: string;
  date_range?: string;
  limit?: number;
  offset?: number;
};

export type BillingGenerateForm = {
  college_options: BillingFilterOption[];
  tax_options: BillingFilterOption[];
  default_invoice_date: string;
  default_due_date: string;
};

export type BillingManualCreatePayload = {
  tenant_id: string;
  invoice_date: string;
  due_date: string;
  line_description: string;
  quantity: number;
  unit_price_cents: number;
  tax_option: string;
  notes?: string;
};

export type BillingManualCreateResult = {
  invoice_id: string;
  invoice_number: string;
};

export type BillingVoidPayload = {
  reason_code: string;
  reason_detail?: string;
};

export type BillingVoidResult = {
  invoice_id: string;
  invoice_number: string;
  credit_note_id: string;
  credit_note_number: string;
  credit_amount_display: string;
};

export type BillingRecordPaymentPayload = {
  amount_cents: number;
  method?: string;
  provider_ref?: string;
};

export type BillingInvoiceDetail = {
  invoice_id: string;
  invoice_number: string;
  status: string;
  status_label: string;
  status_tone: BillingInvoiceRow["status_tone"];
  tenant_id: string;
  college_name: string;
  billed_to: string;
  gstin: string | null;
  issue_date_display: string;
  due_date_display: string;
  place_of_supply: string | null;
  payment_terms: string;
  line_items: {
    description: string;
    period_display: string | null;
    quantity: number;
    amount_display: string;
  }[];
  subtotal_display: string;
  tax_label: string;
  tax_display: string;
  total_display: string;
  amount_due_display: string;
  amount_due_cents: number;
  notes: string | null;
  payment_steps: {
    key: string;
    title: string;
    subtitle: string | null;
    date_display: string | null;
    state: "complete" | "current" | "upcoming" | "muted";
  }[];
  can_void: boolean;
  can_record_payment: boolean;
  info_callout: string;
  billing_email: string | null;
  billing_address_line: string | null;
  plan_modules: string[];
};