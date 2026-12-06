import { Suspense } from "react";

import { TenantDetailScreen } from "@/features/super-admin/components/tenants/tenant-detail-screen";

type PageProps = {
  params: Promise<{ tenantId: string }>;
};

export default async function TenantDetailPage({ params }: PageProps) {
  const { tenantId } = await params;

  return (
    <Suspense fallback={null}>
      <TenantDetailScreen tenantId={tenantId} />
    </Suspense>
  );
}