import type { ReactNode } from "react";

import { SuperAdminProviders } from "@/features/super-admin/components/layout/super-admin-providers";

export default function PlatformLayout({ children }: { children: ReactNode }) {
  return <SuperAdminProviders>{children}</SuperAdminProviders>;
}