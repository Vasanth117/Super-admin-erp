import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeIndianRupee,
  BarChart3,
  Building2,
  Cable,
  CircleDollarSign,
  ClipboardList,
  Code2,
  FileText,
  FlaskConical,
  Globe,
  Headphones,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Megaphone,
  Monitor,
  Package,
  Palette,
  Puzzle,
  Receipt,
  RefreshCw,
  Scale,
  Settings,
  Shield,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";

export type SuperAdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export type SuperAdminNavGroup = {
  label: string;
  items: SuperAdminNavItem[];
};

/** Mirrors Figma `Sidebar / Expanded` (node `4:252`). */
export const superAdminNavigation: SuperAdminNavGroup[] = [
  {
    label: "Platform overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Institution management",
    items: [
      { label: "Colleges / Tenants", href: "/tenants", icon: Building2 },
      { label: "Onboarding", href: "/onboarding", icon: ClipboardList },
      { label: "Tenant lifecycle", href: "/lifecycle", icon: RefreshCw },
    ],
  },
  {
    label: "Sales & commercial",
    items: [
      { label: "Leads & CRM", href: "/crm", icon: Users },
      { label: "Subscription plans", href: "/plans", icon: Package },
      { label: "Module entitlements", href: "/entitlements", icon: Puzzle },
      { label: "Billing & invoices", href: "/billing", icon: Receipt },
      { label: "Payments & revenue", href: "/payments", icon: CircleDollarSign },
      { label: "Contracts & renewals", href: "/contracts", icon: FileText },
    ],
  },
  {
    label: "Platform administration",
    items: [
      { label: "Platform users", href: "/users", icon: UserCog },
      { label: "Branding & domains", href: "/branding", icon: Palette },
      { label: "Platform configuration", href: "/configuration", icon: Settings },
      { label: "Integrations", href: "/integrations", icon: Cable },
      { label: "API & developer", href: "/api-developer", icon: Code2 },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Monitoring", href: "/monitoring", icon: Monitor },
      { label: "Incidents & maintenance", href: "/incidents", icon: Activity },
      { label: "Support & helpdesk", href: "/helpdesk", icon: Headphones },
      { label: "Backup & recovery", href: "/backup", icon: LifeBuoy },
    ],
  },
  {
    label: "Security & governance",
    items: [
      { label: "Security", href: "/security", icon: Shield },
      { label: "Controlled support access", href: "/support-access", icon: KeyRound },
      { label: "Audit logs", href: "/audit", icon: ShieldCheck },
      { label: "Policies & compliance", href: "/compliance", icon: Scale },
    ],
  },
  {
    label: "Communication",
    items: [
      {
        label: "Notifications & announcements",
        href: "/notifications",
        icon: Megaphone,
      },
    ],
  },
  {
    label: "Analytics",
    items: [
      { label: "Business intelligence", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Demo",
    items: [{ label: "Demo mode management", href: "/demo", icon: FlaskConical }],
  },
  {
    label: "Settings",
    items: [{ label: "Global settings", href: "/settings", icon: Globe }],
  },
];

export function findNavItemForPath(pathname: string): SuperAdminNavItem | undefined {
  for (const group of superAdminNavigation) {
    for (const item of group.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return item;
      }
    }
  }
  return undefined;
}