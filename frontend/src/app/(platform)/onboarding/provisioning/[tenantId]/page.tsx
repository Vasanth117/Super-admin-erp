import { RegisterProvisioningScreen } from "@/features/super-admin/components/onboarding/register/register-provisioning-screen";

export default async function RegisterProvisioningPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;
  return <RegisterProvisioningScreen tenantId={tenantId} />;
}