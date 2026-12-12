import type {
  CompliancePage,
  CompliancePolicyCreateRequest,
} from "@/features/super-admin/types/platform-compliance-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchCompliancePage(): Promise<CompliancePage> {
  return apiRequest<CompliancePage>("/platform/compliance/page");
}

export async function createCompliancePolicy(body: CompliancePolicyCreateRequest): Promise<CompliancePage> {
  return apiRequest<CompliancePage>("/platform/compliance/policies", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function sendComplianceReminder(pendingId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/platform/compliance/pending/${pendingId}/remind`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}