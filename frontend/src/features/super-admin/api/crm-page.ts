import type {
  CrmBoardColumnKey,
  CrmColumnPage,
  CrmLeadDetailPage,
  CrmPage,
  CrmPageFiltersQuery,
} from "@/features/super-admin/types/crm-page";
import type { SalesLeadCreatePayload } from "@/features/super-admin/types/crm-lead";
import { apiRequest } from "@/lib/api/client";

function crmQueryString(filters: CrmPageFiltersQuery): string {
  const params = new URLSearchParams();
  params.set("limit", String(filters.limit ?? 10));
  params.set("offset", String(filters.offset ?? 0));
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.owner_id) params.set("owner_id", filters.owner_id);
  if (filters.source) params.set("source", filters.source);
  if (filters.region) params.set("region", filters.region);
  return `?${params.toString()}`;
}

export async function fetchCrmPage(filters: CrmPageFiltersQuery = {}): Promise<CrmPage> {
  return apiRequest<CrmPage>(`/platform/crm/page${crmQueryString(filters)}`);
}

export async function fetchCrmColumnPage(
  columnKey: CrmBoardColumnKey,
  filters: CrmPageFiltersQuery = {},
): Promise<CrmColumnPage> {
  const params = new URLSearchParams(crmQueryString(filters).replace("?", ""));
  params.set("limit", "100");
  return apiRequest<CrmColumnPage>(
    `/platform/crm/columns/${encodeURIComponent(columnKey)}?${params.toString()}`,
  );
}

export async function fetchCrmLeadDetailPage(leadId: string): Promise<CrmLeadDetailPage> {
  return apiRequest<CrmLeadDetailPage>(`/platform/crm/leads/${encodeURIComponent(leadId)}/page`);
}

export async function createCrmLead(payload: SalesLeadCreatePayload): Promise<unknown> {
  return apiRequest("/platform/crm/leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function addCrmLeadNote(leadId: string, summary: string, detail = ""): Promise<unknown> {
  return apiRequest(`/platform/crm/leads/${encodeURIComponent(leadId)}/activities`, {
    method: "POST",
    body: JSON.stringify({ activity_type: "note", summary, detail }),
  });
}

export type CrmLeadConvertPayload = {
  tenant_code: string;
  institution_email?: string | null;
  domain?: string | null;
  submit_registration?: boolean;
};

export async function convertCrmLead(leadId: string, payload: CrmLeadConvertPayload): Promise<unknown> {
  return apiRequest(`/platform/crm/leads/${encodeURIComponent(leadId)}/convert`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}