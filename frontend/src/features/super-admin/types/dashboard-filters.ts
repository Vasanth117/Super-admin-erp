export type DashboardAppliedFilters = {
  months: number;
  growth_year?: number;
  plan_code?: string | null;
  tenant_status?: string | null;
  region?: string | null;
  institution_type?: string | null;
  college_search?: string | null;
};

export type DashboardFilterOptions = {
  period_months: number[];
  growth_years: number[];
  plans: string[];
  tenant_statuses: string[];
  regions: string[];
  institution_types: string[];
};

export const defaultDashboardFilters: DashboardAppliedFilters = {
  months: 12,
  growth_year: new Date().getFullYear(),
  plan_code: null,
  tenant_status: null,
  region: null,
  institution_type: null,
  college_search: null,
};

export function filtersToQueryString(filters: DashboardAppliedFilters): string {
  const params = new URLSearchParams();
  params.set("months", String(filters.months));
  if (filters.growth_year) params.set("growth_year", String(filters.growth_year));
  if (filters.plan_code) params.set("plan_code", filters.plan_code);
  if (filters.tenant_status) params.set("tenant_status", filters.tenant_status);
  if (filters.region) params.set("region", filters.region);
  if (filters.institution_type) params.set("institution_type", filters.institution_type);
  const search = filters.college_search?.trim();
  if (search) params.set("college_search", search);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}