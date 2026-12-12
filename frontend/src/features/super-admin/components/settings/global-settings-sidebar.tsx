"use client";

import {
  Building2,
  Database,
  Mail,
  Receipt,
  Server,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import type { GlobalSettingsNavItem } from "@/features/super-admin/types/platform-global-settings-page";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  building: Building2,
  shield: Shield,
  mail: Mail,
  receipt: Receipt,
  database: Database,
  server: Server,
  user: User,
};

function isNavActive(item: GlobalSettingsNavItem, pathname: string, section: string | null) {
  if (item.key === "profile") {
    return pathname === "/settings/profile";
  }
  if (pathname !== "/settings") {
    return false;
  }
  if (item.key === "organisation") {
    return !section || section === "organisation";
  }
  return section === item.key;
}

export function GlobalSettingsSidebar({ items }: { items: GlobalSettingsNavItem[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const section = searchParams.get("section");

  return (
    <nav className="w-full shrink-0 lg:w-[220px]" aria-label="Settings sections">
      <ul className="space-y-0.5 rounded-xl border border-[#e2e8f0] bg-white p-2">
        {items.map((item) => {
          const Icon = ICONS[item.icon_key] ?? Building2;
          const active = isNavActive(item, pathname, section);
          const href = item.href ?? "/settings";
          return (
            <li key={item.key}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#eff6ff] text-[#1d4ed8]"
                    : "text-[#64748b] hover:bg-[#f8fafc] hover:text-[#0f172a]",
                )}
              >
                <Icon className={cn("size-[18px] shrink-0", active ? "text-[#2563eb]" : "text-[#94a3b8]")} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}