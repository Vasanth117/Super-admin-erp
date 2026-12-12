export type IncidentsTab = { tab_key: string; label: string; count: number };

export type IncidentsListRow = {
  incident_id: string;
  reference: string;
  title: string;
  display_title: string;
  severity_label: string;
  severity_tone: string;
  affected_label: string;
  commander_initials: string;
  commander_name: string;
  commander_tone: string;
  started_label: string;
  status_label: string;
  status_tone: string;
  href: string;
};

export type MaintenanceListRow = {
  maintenance_id: string;
  title: string;
  schedule_label: string;
  scope_label: string;
  notified_label: string;
  status_label: string;
  status_tone: string;
};

export type StatusPageComponent = {
  name: string;
  status_label: string;
  status_tone: string;
};

export type StatusPageEntry = {
  reference: string;
  title: string;
  status_label: string;
  status_tone: string;
  updated_label: string;
};

export type IncidentsPage = {
  page_title: string;
  page_subtitle: string;
  open_count: number;
  active_tab: string;
  tabs: IncidentsTab[];
  can_manage: boolean;
  incident_rows: IncidentsListRow[];
  maintenance_rows: MaintenanceListRow[];
  upcoming_maintenance: MaintenanceListRow[];
  status_components: StatusPageComponent[];
  status_updates: StatusPageEntry[];
};

export type IncidentTimelineItem = {
  time_label: string;
  title: string;
  body: string;
  tone: string;
  is_public: boolean;
};

export type IncidentDetailPage = {
  incident_id: string;
  reference: string;
  title: string;
  display_title: string;
  severity_label: string;
  severity_tone: string;
  status_label: string;
  status_tone: string;
  commander_initials: string;
  commander_name: string;
  commander_tone: string;
  started_label: string;
  duration_label: string;
  affected_tenants_label: string;
  affected_services_label: string;
  info_banner: string | null;
  can_manage: boolean;
  timeline: IncidentTimelineItem[];
};