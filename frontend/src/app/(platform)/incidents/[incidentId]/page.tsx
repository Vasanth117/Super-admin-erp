import { IncidentDetailScreen } from "@/features/super-admin/components/incidents/incident-detail-screen";

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ incidentId: string }>;
}) {
  const { incidentId } = await params;
  return <IncidentDetailScreen incidentId={incidentId} />;
}