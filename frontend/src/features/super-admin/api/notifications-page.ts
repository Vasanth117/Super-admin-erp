import type {
  NotificationAnnouncementCreateRequest,
  NotificationAnnouncementPreview,
  NotificationAnnouncementPreviewRequest,
  NotificationAnnouncementWriteRequest,
  NotificationAnnouncementWriteResult,
  NotificationCreateForm,
  NotificationNewAnnouncementForm,
  NotificationsPage,
} from "@/features/super-admin/types/platform-notifications-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchNotificationsPage(tab: string): Promise<NotificationsPage> {
  const qs = tab ? `?tab=${encodeURIComponent(tab)}` : "";
  return apiRequest<NotificationsPage>(`/platform/notifications/page${qs}`);
}

export async function fetchNotificationCreateForm(): Promise<NotificationCreateForm> {
  return apiRequest<NotificationCreateForm>("/platform/notifications/create/form");
}

export async function fetchNotificationNewForm(): Promise<NotificationNewAnnouncementForm> {
  return apiRequest<NotificationNewAnnouncementForm>("/platform/notifications/announcements/new/form");
}

export async function previewNotificationAnnouncement(
  body: NotificationAnnouncementPreviewRequest,
): Promise<NotificationAnnouncementPreview> {
  return apiRequest<NotificationAnnouncementPreview>("/platform/notifications/announcements/preview", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function saveNotificationAnnouncement(
  body: NotificationAnnouncementWriteRequest,
): Promise<NotificationAnnouncementWriteResult> {
  return apiRequest<NotificationAnnouncementWriteResult>("/platform/notifications/announcements/save", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function createNotificationAnnouncement(
  body: NotificationAnnouncementCreateRequest,
): Promise<NotificationsPage> {
  return apiRequest<NotificationsPage>("/platform/notifications/announcements", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function publishNotificationAnnouncement(recordId: string): Promise<NotificationsPage> {
  return apiRequest<NotificationsPage>(`/platform/notifications/announcements/${recordId}/publish`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function patchNotificationTemplate(
  templateId: string,
  isActive: boolean,
): Promise<NotificationsPage> {
  return apiRequest<NotificationsPage>(`/platform/notifications/templates/${templateId}`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: isActive }),
  });
}