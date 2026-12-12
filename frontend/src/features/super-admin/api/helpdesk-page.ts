import type {
  HelpdeskPage,
  HelpdeskPageFiltersQuery,
  HelpdeskTicketCreateBody,
  HelpdeskTicketDetailPage,
  HelpdeskTicketReplyBody,
} from "@/features/super-admin/types/platform-helpdesk-page";
import { apiRequest } from "@/lib/api/client";

function buildSearch(filters: HelpdeskPageFiltersQuery): string {
  const search = new URLSearchParams();
  if (filters.tab) search.set("tab", filters.tab);
  if (filters.q) search.set("q", filters.q);
  if (filters.priority) search.set("priority", filters.priority);
  if (filters.college_id) search.set("college_id", filters.college_id);
  if (filters.category) search.set("category", filters.category);
  return search.toString();
}

export async function fetchHelpdeskPage(filters: HelpdeskPageFiltersQuery = {}): Promise<HelpdeskPage> {
  const qs = buildSearch({ tab: "my_queue", ...filters });
  return apiRequest<HelpdeskPage>(`/platform/helpdesk/page?${qs}`);
}

export async function fetchHelpdeskTicketDetailPage(ticketId: string): Promise<HelpdeskTicketDetailPage> {
  return apiRequest<HelpdeskTicketDetailPage>(`/platform/helpdesk/${ticketId}/page`);
}

export async function createHelpdeskTicket(
  body: HelpdeskTicketCreateBody,
): Promise<HelpdeskTicketDetailPage> {
  return apiRequest<HelpdeskTicketDetailPage>("/platform/helpdesk/page/tickets", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function postHelpdeskTicketReply(
  ticketId: string,
  body: HelpdeskTicketReplyBody,
): Promise<HelpdeskTicketDetailPage> {
  return apiRequest<HelpdeskTicketDetailPage>(`/platform/helpdesk/${ticketId}/reply`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function resolveHelpdeskTicket(ticketId: string): Promise<HelpdeskTicketDetailPage> {
  return apiRequest<HelpdeskTicketDetailPage>(`/platform/helpdesk/${ticketId}/resolve`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function requestHelpdeskSupportAccess(ticketId: string): Promise<HelpdeskTicketDetailPage> {
  return apiRequest<HelpdeskTicketDetailPage>(`/platform/helpdesk/${ticketId}/support-access`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}