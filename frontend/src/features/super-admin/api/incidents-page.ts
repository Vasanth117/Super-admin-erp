import type {
  IncidentDetailPage,
  IncidentsPage,
  MaintenanceListRow,
} from "@/features/super-admin/types/platform-incidents-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchIncidentsPage(tab: string): Promise<IncidentsPage> {
  const search = new URLSearchParams({ tab });
  return apiRequest<IncidentsPage>(`/platform/incidents/page?${search.toString()}`);
}

export async function fetchIncidentDetailPage(incidentId: string): Promise<IncidentDetailPage> {
  return apiRequest<IncidentDetailPage>(`/platform/incidents/${incidentId}/page`);
}

export async function declareIncident(payload: {
  title: string;
  description: string;
  severity: string;
  affected_summary?: string;
  affected_services?: string;
  affected_tenant_count?: number;
}): Promise<IncidentDetailPage> {
  return apiRequest<IncidentDetailPage>("/platform/incidents/page/declare", {
    method: "POST",
    body: payload,
  });
}

export async function scheduleMaintenance(payload: {
  title: string;
  starts_at: string;
  ends_at: string;
  timezone_label?: string;
  impact?: string;
  tenant_scope?: string;
  college_message?: string;
  notify_email?: boolean;
  notify_in_app?: boolean;
  notify_sms?: boolean;
}): Promise<MaintenanceListRow> {
  return apiRequest<MaintenanceListRow>("/platform/incidents/page/maintenance", {
    method: "POST",
    body: payload,
  });
}

export async function postIncidentStatusUpdate(
  incidentId: string,
  payload: { message: string; is_public?: boolean },
): Promise<IncidentDetailPage> {
  return apiRequest<IncidentDetailPage>(`/platform/incidents/${incidentId}/status-update`, {
    method: "POST",
    body: { is_public: true, ...payload },
  });
}

export async function resolveIncident(incidentId: string): Promise<IncidentDetailPage> {
  return apiRequest<IncidentDetailPage>(`/platform/incidents/${incidentId}/resolve`, {
    method: "POST",
    body: {},
  });
}