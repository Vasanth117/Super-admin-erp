import { PlatformRolePermissionsScreen } from "@/features/super-admin/components/users/platform-role-permissions-screen";

type Props = {
  params: Promise<{ roleCode: string }>;
};

export default async function PlatformRolePermissionsPage({ params }: Props) {
  const { roleCode } = await params;
  return <PlatformRolePermissionsScreen roleCode={roleCode} />;
}