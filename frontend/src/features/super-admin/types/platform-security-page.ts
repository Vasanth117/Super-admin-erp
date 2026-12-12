export type SecurityKpiCard = {
  key: string;
  label: string;
  value: string;
  trend_label: string | null;
  trend_tone: string;
  icon_key: string;
};

export type SecurityPostureBlock = {
  score: number;
  score_max: number;
  recommendations_count: number;
};

export type SecurityAlertRow = {
  event_id: string;
  alert_label: string;
  source_label: string;
  severity_label: string;
  severity_tone: string;
  time_label: string;
  status_label: string;
  status_tone: string;
  action_label: string;
  action_key: string;
};

export type SecuritySessionRow = {
  session_id: string;
  user_id: string;
  user_initials: string;
  user_name: string;
  avatar_tone: string;
  is_current: boolean;
  device_label: string;
  location_label: string;
  ip_label: string;
  signed_in_label: string;
  can_revoke: boolean;
};

export type SecurityPage = {
  page_title: string;
  page_subtitle: string;
  can_manage: boolean;
  policies_href: string;
  posture: SecurityPostureBlock;
  kpis: SecurityKpiCard[];
  alerts: SecurityAlertRow[];
  sessions: SecuritySessionRow[];
};