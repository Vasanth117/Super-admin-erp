import { AuditPageScreen } from "@/features/super-admin/components/audit/audit-page-screen";

type Props = { params: Promise<{ actorId: string }> };

export default async function Page({ params }: Props) {
  const { actorId } = await params;
  return <AuditPageScreen actorId={actorId} />;
}