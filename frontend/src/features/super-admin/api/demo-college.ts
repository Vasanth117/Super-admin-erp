import { apiRequest } from "@/lib/api/client";

export type DemoCollegeStatus = {
  seeded: boolean;
  tenant_code: string;
  tenant_id?: string;
  is_demo?: boolean;
  student_profiles?: number;
  generator_version?: string | null;
  dataset_status?: string | null;
};

export async function fetchDemoCollegeStatus(): Promise<DemoCollegeStatus> {
  return apiRequest<DemoCollegeStatus>("/platform/demo-college/status");
}