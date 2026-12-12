import { SupportAccessSessionScreen } from "@/features/super-admin/components/support-access/support-access-session-screen";

type Props = { params: Promise<{ sessionId: string }> };

export default async function Page({ params }: Props) {
  const { sessionId } = await params;
  return <SupportAccessSessionScreen sessionId={sessionId} />;
}