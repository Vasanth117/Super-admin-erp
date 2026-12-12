import type { AuditEventDetail, AuditPage } from "@/features/super-admin/types/platform-audit-page";
import { apiRequest } from "@/lib/api/client";

export type AuditPageParams = {
  q?: string;
  date_range?: string;
  actor_id?: string | null;
  action?: string | null;
  college_id?: string | null;
  offset?: number;
  limit?: number;
  event_id?: string | null;
};

export async function fetchAuditPage(params: AuditPageParams): Promise<AuditPage> {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.date_range) search.set("date_range", params.date_range);
  if (params.actor_id) search.set("actor_id", params.actor_id);
  if (params.action) search.set("action", params.action);
  if (params.college_id) search.set("college_id", params.college_id);
  if (params.offset != null) search.set("offset", String(params.offset));
  if (params.limit != null) search.set("limit", String(params.limit));
  if (params.event_id) search.set("event_id", params.event_id);
  const query = search.toString();
  return apiRequest<AuditPage>(`/platform/audit/page${query ? `?${query}` : ""}`);
}

export async function fetchAuditEventDetail(eventId: string): Promise<AuditEventDetail> {
  return apiRequest<AuditEventDetail>(`/platform/audit/page/events/${encodeURIComponent(eventId)}`);
}