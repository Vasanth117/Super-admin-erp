export type IntegrationStatusTone = "connected" | "degraded" | "not_connected";

export type IntegrationTabCount = {
  tab_key: string;
  label: string;
  count: number;
};

export type IntegrationMetricItem = {
  label: string;
  value: string;
};

export type IntegrationCardRow = {
  provider_code: string;
  name: string;
  subtitle: string;
  category: string;
  icon_key: string;
  status_label: string;
  status_tone: IntegrationStatusTone;
  metrics: IntegrationMetricItem[];
  footer_note: string;
  action_label: string;
  can_configure: boolean;
};

export type IntegrationsPage = {
  page_title: string;
  page_subtitle: string;
  active_tab: string;
  tabs: IntegrationTabCount[];
  cards: IntegrationCardRow[];
  can_manage: boolean;
};

export type IntegrationHealthAlert = {
  tone: "success" | "warning" | "error" | "muted";
  title: string;
  message: string;
};

export type IntegrationEditorField = {
  key: string;
  label: string;
  field_type: "text" | "secret" | "url" | "mode";
  required: boolean;
  value: string;
  placeholder: string;
  helper_text: string | null;
  read_only: boolean;
  has_stored_value: boolean;
};

export type IntegrationEditorPage = {
  provider_code: string;
  title: string;
  subtitle: string;
  configuration_id: string | null;
  connected: boolean;
  fields: IntegrationEditorField[];
  health_alert: IntegrationHealthAlert | null;
  can_manage: boolean;
  can_test_connection: boolean;
  save_label: string;
  guide_title: string | null;
  guide_items: string[];
  icon_key: string;
};

export type IntegrationEditorSaveRequest = {
  mode?: string;
  key_id?: string;
  key_secret?: string;
  webhook_url?: string;
  webhook_secret?: string;
  region?: string;
  bucket_name?: string;
  connect?: boolean;
};

export type IntegrationEditorSaveResult = {
  message: string;
  connected: boolean;
};

export type IntegrationTestConnectionResult = {
  status: string;
  message: string;
};