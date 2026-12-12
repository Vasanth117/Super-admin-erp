export type DemoBanner = {
  title: string;
  body: string;
};

export type DemoTenantRow = {
  demo_id: string;
  tenant_id: string;
  demo_name: string;
  demo_initials: string;
  demo_tone: string;
  host_label: string;
  prepared_for_label: string;
  dataset_label: string;
  owner_initials: string;
  owner_name: string;
  owner_tone: string;
  expires_label: string;
  status_label: string;
  status_tone: string;
  tenant_href: string | null;
};

export type DemoPage = {
  page_title: string;
  page_subtitle: string;
  environment_badge: string;
  banner: DemoBanner;
  table_headers: string[];
  can_manage: boolean;
  demo_rows: DemoTenantRow[];
};

export type DemoSelectOption = {
  value: string;
  label: string;
};

export type DemoModuleOption = {
  code: string;
  label: string;
};

export type DemoCreateForm = {
  drawer_title: string;
  drawer_subtitle: string;
  info_banner: DemoBanner;
  default_demo_name: string;
  lead_options: DemoSelectOption[];
  dataset_options: DemoSelectOption[];
  module_options: DemoModuleOption[];
  default_module_codes: string[];
  expiry_options: DemoSelectOption[];
  default_expiry_days: number;
  default_reset_nightly: boolean;
};

export type DemoTenantCreateRequest = {
  demo_name: string;
  linked_lead_id?: string | null;
  dataset_key: string;
  module_codes: string[];
  expires_after_days: number;
  reset_nightly: boolean;
};