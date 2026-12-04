import type { SVGProps } from "react";

import type { SuperAdminIconName } from "./names";
import { superAdminIconRegistry } from "./registry";

export type SuperAdminIconProps = SVGProps<SVGSVGElement> & {
  name: SuperAdminIconName;
};

/** Render a Lucide icon from the Super Admin Figma design system by slug. */
export function SuperAdminIcon({ name, ...props }: SuperAdminIconProps) {
  const Icon = superAdminIconRegistry[name];
  if (!Icon) return null;
  return <Icon {...props} />;
}
