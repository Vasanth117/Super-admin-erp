export type SupportAccessTab = { tab_key: string; label: string; count: number };

export type SupportAccessRequestRow = {
  row_id: string;
  request_id: string;
  request_number: string;
  requester_initials: string;
  requester_name: string;
  requester_role: string;
  requester_tone: string;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  college_tone: string;
  ticket_label: string;
  access_label: string;
  access_tone: string;
  duration_label: string;
  status_key: string;
  request_status: string;
  status_label: string;
  status_tone: string;
  session_id: string | null;
  href: string | null;
  can_approve: boolean;
  can_deny: boolean;
  can_start_session: boolean;
};

export type SupportAccessPage = {
  page_title: string;
  page_subtitle: string;
  pending_count: number;
  can_request: boolean;
  can_approve: boolean;
  active_tab: string;
  tabs: SupportAccessTab[];
  rows: SupportAccessRequestRow[];
};

export type SupportAccessRequestForm = {
  colleges: { value: string; label: string }[];
  tickets_by_tenant: Record<string, { value: string; label: string }[]>;
  modules: { key: string; label: string }[];
  duration_options: { value: number; label: string }[];
  safeguards: { title: string; body: string }[];
};

export type SupportAccessRequestSubmit = {
  tenant_id: string;
  ticket_id?: string | null;
  access_mode: "read_only" | "read_write";
  module_keys: string[];
  duration_minutes: number;
  justification: string;
};

export type SupportAccessDecision = {
  decision: "approved" | "rejected";
  notes?: string | null;
};

export type SupportAccessSessionPage = {
  session_id: string;
  request_id: string;
  request_number: string;
  display_title: string;
  status_label: string;
  status_tone: string;
  access_label: string;
  access_tone: string;
  expiry_warning: string | null;
  expiry_detail: string | null;
  engineer_initials: string;
  engineer_name: string;
  engineer_tone: string;
  scope_label: string;
  ticket_label: string;
  started_label: string;
  can_end_session: boolean;
  activities: {
    time_label: string;
    action_label: string;
    action_tone: string;
    resource_label: string;
  }[];
};