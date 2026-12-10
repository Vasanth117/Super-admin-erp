import { ContractDetailScreen } from "@/features/super-admin/components/contracts/contract-detail-screen";

export default async function Page({ params }: { params: Promise<{ contractId: string }> }) {
  const { contractId } = await params;
  return <ContractDetailScreen contractId={contractId} />;
}