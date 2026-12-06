/** Types aligned with `app.modules.platform.schemas` (backend). */

export type TenantCountSummary = {
  total_registered: number;
  active: number;
  suspended: number;
  onboarding: number;
  awaiting_verification: number;
  provisioning: number;
  failed: number;
  cancelled: number;
};

export type ServiceHealthComponent = {
  name: string;
  status: "healthy" | "degraded" | "unavailable" | "unknown";
  detail?: string | null;
};

export type ServiceHealthSummary = {
  overall: "healthy" | "degraded" | "unavailable" | "unknown";
  components: ServiceHealthComponent[];
};

export type PlatformAlert = {
  id: string;
  code: string;
  title: string;
  message: string;
  severity: string;
  source: string;
  related_tenant_id: string | null;
  created_at: string;
};

export type PlatformActivityItem = {
  id: string;
  action: string;
  actor_id: string | null;
  resource_type: string;
  resource_id: string | null;
  tenant_id: string | null;
  created_at: string;
};

export type PlatformDashboard = {
  generated_at: string;
  tenant_counts: TenantCountSummary;
  api_health: ServiceHealthSummary;
  critical_alerts: PlatformAlert[];
  recent_admin_activities: PlatformActivityItem[];
};