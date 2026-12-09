import { PlanVersionsScreen } from "@/features/super-admin/components/plans/plan-versions-screen";

type Props = { params: Promise<{ planCode: string }> };

export default async function Page({ params }: Props) {
  const { planCode } = await params;
  return <PlanVersionsScreen planCode={planCode} />;
}