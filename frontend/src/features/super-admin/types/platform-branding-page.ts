export type DnsTone = "verified" | "pending" | "failed";
export type SslTone = "active" | "waiting" | "expiring";
export type LoginBackgroundOption = "brand_panel" | "gradient" | "photo";

export type BrandingTenantOption = {
  tenant_id: string;
  label: string;
  initials: string;
};

export type CustomDomainRow = {
  domain_id: string;
  domain: string;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  dns_label: string;
  dns_tone: DnsTone;
  ssl_label: string;
  ssl_tone: SslTone;
  expires_display: string;
  branding_href: string;
};

export type DnsRecordRow = {
  record_type: string;
  host: string;
  value: string;
  ttl: string;
};

export type DomainVerificationPanel = {
  domain_id: string;
  domain: string;
  title: string;
  subtitle: string;
  records: DnsRecordRow[];
  alert_message: string;
  can_check_now: boolean;
};

export type CustomDomainsPage = {
  rows: CustomDomainRow[];
  selected_verification: DomainVerificationPanel | null;
  can_add_domain: boolean;
  tenant_options: BrandingTenantOption[];
};

export type CustomDomainCreateRequest = {
  tenant_id: string;
  domain: string;
};

export type CustomDomainCreateResult = {
  domain_id: string;
  domain: string;
  message: string;
};

export type DomainDnsCheckResult = {
  domain_id: string;
  dns_label: string;
  dns_tone: DnsTone;
  alert_message: string;
};

export type BrandingLogoField = {
  file_name?: string | null;
  file_size_display?: string | null;
  mime_type?: string | null;
  file_id?: string | null;
};

export type TenantBrandingEditorPage = {
  tenant_id: string;
  college_name: string;
  page_title: string;
  display_name: string;
  primary_color: string;
  accent_color: string;
  login_background: LoginBackgroundOption;
  email_footer: string;
  logo: BrandingLogoField;
  favicon: BrandingLogoField;
  preview_domain: string;
  login_tagline: string;
  can_publish: boolean;
  can_reset: boolean;
  has_unpublished_changes: boolean;
};

export type TenantBrandingDraftUpdate = {
  display_name?: string;
  primary_color?: string;
  accent_color?: string;
  login_background?: LoginBackgroundOption;
  email_footer?: string;
};

export type TenantBrandingActionResult = {
  tenant_id: string;
  message: string;
};