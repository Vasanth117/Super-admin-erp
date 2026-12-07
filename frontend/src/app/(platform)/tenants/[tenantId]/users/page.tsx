import { Suspense } from "react";

import { TenantUsersListScreen } from "@/features/super-admin/components/tenants/tenant-users-list-screen";

type PageProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ segment?: string }>;
};

export default async function TenantUsersListPage({ params, searchParams }: PageProps) {
  const { tenantId } = await params;
  const { segment = "students" } = await searchParams;

  return (
    <Suspense fallback={null}>
      <TenantUsersListScreen tenantId={tenantId} initialSegment={segment} />
    </Suspense>
  );
}