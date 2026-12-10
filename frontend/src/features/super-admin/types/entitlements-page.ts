export type EntitlementsFilterOption = { value: string; label: string };

export type EntitlementsMatrixCell = {
  status: "included" | "addon" | "excluded" | "locked";
};

export type EntitlementsMatrixRow = {
  tenant_id: string;
  college_name: string;
  college_initials: string;
  plan_code: string;
  plan_label: string;
  cells: Record<string, EntitlementsMatrixCell>;
};

export type EntitlementsActiveOverrideRow = {
  override_id: string;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  module_code: string;
  module_label: string;
  granted_by_name: string | null;
  granted_by_initials: string | null;
  expires_display: string;
  reason: string;
};

export type EntitlementsHistoryEvent = {
  event_id: string;
  tone: "positive" | "negative" | "warning" | "neutral";
  title: string;
  subtitle: string;
  date_display: string;
  date_iso: string;
};

export type EntitlementsPage = {
  generated_at: string;
  columns: { code: string; label: string }[];
  rows: EntitlementsMatrixRow[];
  filters: {
    plan_options: EntitlementsFilterOption[];
    module_options: EntitlementsFilterOption[];
  };
  active_overrides: EntitlementsActiveOverrideRow[];
  history: EntitlementsHistoryEvent[];
  total_rows: number;
};

export type EntitlementsGrantForm = {
  college_options: EntitlementsFilterOption[];
  module_options: EntitlementsFilterOption[];
  access_level_options: EntitlementsFilterOption[];
};

export type EntitlementsGrantPayload = {
  tenant_id: string;
  module_code: string;
  access_level: "full" | "read_only";
  effective_from: string;
  effective_to: string;
  reason: string;
};

export type EntitlementsGrantResult = {
  override_id: string;
  message: string;
};

export type EntitlementsPageQuery = {
  search?: string;
  plan_code?: string;
  module_code?: string;
  tenant_id?: string;
  limit?: number;
  offset?: number;
};