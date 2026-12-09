import { PlanEditScreen } from "@/features/super-admin/components/plans/plan-edit-screen";

type Props = { params: Promise<{ planCode: string }> };

export default async function Page({ params }: Props) {
  const { planCode } = await params;
  return <PlanEditScreen planCode={planCode} />;
}