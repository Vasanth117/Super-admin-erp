import { HelpdeskTicketDetailScreen } from "@/features/super-admin/components/helpdesk/helpdesk-ticket-detail-screen";

type Props = { params: Promise<{ ticketId: string }> };

export default async function Page({ params }: Props) {
  const { ticketId } = await params;
  return <HelpdeskTicketDetailScreen ticketId={ticketId} />;
}