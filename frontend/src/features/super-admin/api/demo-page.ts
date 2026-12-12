import type {
  DemoCreateForm,
  DemoPage,
  DemoTenantCreateRequest,
} from "@/features/super-admin/types/platform-demo-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchDemoPage(): Promise<DemoPage> {
  return apiRequest<DemoPage>("/platform/demo/page");
}

export async function fetchDemoCreateForm(): Promise<DemoCreateForm> {
  return apiRequest<DemoCreateForm>("/platform/demo/create/form");
}

export async function createDemoTenant(body: DemoTenantCreateRequest): Promise<DemoPage> {
  return apiRequest<DemoPage>("/platform/demo/tenants", {
    method: "POST",
    body: JSON.stringify(body),
  });
}