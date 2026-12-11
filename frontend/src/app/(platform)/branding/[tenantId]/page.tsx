import { BrandingEditorScreen } from "@/features/super-admin/components/branding/branding-editor-screen";

type Props = {
  params: Promise<{ tenantId: string }>;
};

export default async function Page({ params }: Props) {
  const { tenantId } = await params;
  return <BrandingEditorScreen tenantId={tenantId} />;
}