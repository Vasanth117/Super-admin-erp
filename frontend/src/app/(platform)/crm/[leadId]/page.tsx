import { CrmLeadDetailScreen } from "@/features/super-admin/components/crm/crm-lead-detail-screen";

type Props = { params: Promise<{ leadId: string }> };

export default async function Page({ params }: Props) {
  const { leadId } = await params;
  return <CrmLeadDetailScreen leadId={leadId} />;
}