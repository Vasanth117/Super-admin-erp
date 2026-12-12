export type HelpdeskTab = { tab_key: string; label: string; count: number };

export type HelpdeskKpiCard = {
  key: string;
  label: string;
  value: string;
  trend_label: string | null;
  trend_tone: string;
  trend_direction?: string | null;
  icon_key: string;
};

export type HelpdeskFilterOption = { value: string; label: string };

export type HelpdeskPageFilters = {
  priorities: HelpdeskFilterOption[];
  colleges: HelpdeskFilterOption[];
  categories: HelpdeskFilterOption[];
};

export type HelpdeskTicketRow = {
  ticket_id: string;
  ticket_number: string;
  subject: string;
  display_title: string;
  tenant_id: string;
  college_name: string;
  college_initials: string;
  college_tone: string;
  priority_label: string;
  priority_tone: string;
  assignee_initials: string;
  assignee_name: string;
  assignee_tone: string;
  sla_label: string;
  sla_tone: string;
  status_label: string;
  status_tone: string;
  href: string;
};

export type HelpdeskPage = {
  page_title: string;
  page_subtitle: string;
  open_count: number;
  active_tab: string;
  tabs: HelpdeskTab[];
  can_manage: boolean;
  kpis: HelpdeskKpiCard[];
  filters: HelpdeskPageFilters;
  ticket_rows: HelpdeskTicketRow[];
};

export type HelpdeskTicketMessageItem = {
  message_id: string;
  author_initials: string;
  author_name: string;
  author_role: string;
  avatar_tone: string;
  time_label: string;
  body: string;
  is_internal: boolean;
  message_kind: "customer" | "staff" | "internal" | string;
  attachment_name?: string | null;
  attachment_size_label?: string | null;
};

export type HelpdeskRelatedTicketRow = {
  ticket_id: string;
  display_title: string;
  subtitle?: string | null;
  status_label: string;
  status_tone: string;
  href: string;
};

export type HelpdeskTicketDetailPage = {
  ticket_id: string;
  ticket_number: string;
  subject: string;
  display_title: string;
  priority_label: string;
  priority_tone: string;
  status_label: string;
  status_tone: string;
  college_name: string;
  category_label: string;
  sla_resolve_label: string;
  assignee_initials: string;
  assignee_name: string;
  assignee_tone: string;
  support_access_label: string;
  support_access_tone: string;
  can_manage: boolean;
  can_request_support_access: boolean;
  tenant_id: string;
  messages: HelpdeskTicketMessageItem[];
  related_tickets: HelpdeskRelatedTicketRow[];
};

export type HelpdeskTicketCreateBody = {
  tenant_id: string;
  subject: string;
  description: string;
  category?: string;
  priority?: string;
  requester_email?: string | null;
};

export type HelpdeskTicketReplyBody = {
  body: string;
  is_internal?: boolean;
};

export type HelpdeskPageFiltersQuery = {
  tab?: string;
  q?: string;
  priority?: string;
  college_id?: string;
  category?: string;
};