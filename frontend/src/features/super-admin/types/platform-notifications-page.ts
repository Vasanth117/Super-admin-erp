export type NotificationTab = { tab_key: string; label: string };

export type NotificationKpiCard = {
  key: string;
  label: string;
  value: string;
  icon_key: string;
};

export type NotificationKindOption = { value: string; label: string };
export type NotificationAudienceOption = { value: string; label: string };

export type NotificationAnnouncementRow = {
  announcement_id: string;
  record_id: string;
  title: string;
  audience_line: string;
  kind_label: string;
  kind_tone: string;
  icon_key: string;
  status_label: string;
  status_tone: string;
  updated_label: string;
  can_publish: boolean;
};

export type NotificationTemplateRow = {
  template_id: string;
  template_key: string;
  name: string;
  module_label: string;
  channel_label: string;
  channel_tone: string;
  status_label: string;
  status_tone: string;
  body_preview: string;
  is_active: boolean;
  can_toggle: boolean;
};

export type NotificationsPage = {
  page_title: string;
  page_subtitle: string;
  active_tab: string;
  tabs: NotificationTab[];
  kpi_cards: NotificationKpiCard[];
  announcement_table_headers: string[];
  template_table_headers: string[];
  announcement_rows: NotificationAnnouncementRow[];
  template_rows: NotificationTemplateRow[];
  can_manage: boolean;
};

export type NotificationCreateForm = {
  kind_options: NotificationKindOption[];
  audience_options: NotificationAudienceOption[];
};

export type NotificationAnnouncementCreateRequest = {
  title: string;
  audience_line: string;
  kind: string;
  body: string;
};

export type NotificationNewAnnouncementForm = {
  page_title: string;
  back_label: string;
  audience_options: NotificationAudienceOption[];
  recipient_options: NotificationKindOption[];
  priority_options: NotificationKindOption[];
  channel_defaults: { email: boolean; in_app: boolean; sms: boolean };
  default_scheduled_for_local: string;
  preview_channel_label: string;
};

export type NotificationAnnouncementPreviewRequest = {
  title: string;
  audience_preset: string;
  recipient_preset: string;
  channel_email: boolean;
  channel_in_app: boolean;
  channel_sms: boolean;
  body: string;
};

export type NotificationAnnouncementPreview = {
  preview_channel_label: string;
  banner_title: string;
  banner_body: string;
  recipients_label: string;
  sms_cost_label: string;
};

export type NotificationAnnouncementWriteRequest = {
  title: string;
  audience_preset: string;
  recipient_preset: string;
  channel_email: boolean;
  channel_in_app: boolean;
  channel_sms: boolean;
  body: string;
  scheduled_for_local: string | null;
  priority: string;
  intent: "draft" | "schedule" | "test";
};

export type NotificationAnnouncementWriteResult = {
  record_id: string;
  announcement_id: string;
  status_label: string;
  message: string;
};