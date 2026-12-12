export type ComplianceBanner = { title: string; body: string };

export type CompliancePolicyRow = {
  policy_id: string;
  title: string;
  version_label: string;
  owner_initials: string;
  owner_name: string;
  owner_tone: string;
  last_reviewed_label: string;
  acceptance_label: string | null;
  accepted_count: number | null;
  required_count: number | null;
  acceptance_progress_pct: number | null;
  status_label: string;
  status_tone: string;
};

export type CompliancePendingRow = {
  pending_id: string;
  college_initials: string;
  college_name: string;
  college_tone: string;
  policy_label: string;
  sent_label: string;
  status_label: string;
  status_tone: string;
  can_remind: boolean;
};

export type ComplianceControlRow = {
  control_id: string;
  title: string;
  status: string;
  detail: string;
  icon_key: string;
};

export type CompliancePage = {
  page_title: string;
  page_subtitle: string;
  banner: ComplianceBanner;
  policy_table_headers: string[];
  pending_section_title: string;
  control_section_title: string;
  can_manage: boolean;
  policy_rows: CompliancePolicyRow[];
  pending_rows: CompliancePendingRow[];
  control_rows: ComplianceControlRow[];
};

export type CompliancePolicyCreateRequest = {
  title: string;
  version_label: string;
};