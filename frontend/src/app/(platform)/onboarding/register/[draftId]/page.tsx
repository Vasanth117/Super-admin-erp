import { RegisterCollegeWizard } from "@/features/super-admin/components/onboarding/register/register-college-wizard";

export default async function RegisterCollegeDraftPage({
  params,
}: {
  params: Promise<{ draftId: string }>;
}) {
  const { draftId } = await params;
  return <RegisterCollegeWizard draftId={draftId} />;
}