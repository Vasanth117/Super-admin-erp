import { RegisterCompleteScreen } from "@/features/super-admin/components/onboarding/register/register-complete-screen";

export default async function RegisterCompletePage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = await params;
  return <RegisterCompleteScreen tenantId={tenantId} />;
}