import { GraduationCap, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";

import { saColors } from "@/features/super-admin/styles/tokens";

export const superAdminAuthStats = [
  { value: "148", label: "Institutions" },
  { value: "4.86 L", label: "Students" },
  { value: "99.98%", label: "Uptime (30d)" },
] as const;

type SuperAdminAuthShellProps = {
  children: ReactNode;
  /** Hide environment badge on minimal/error-only panels */
  showEnvironmentBadge?: boolean;
};

export function SuperAdminAuthShell({
  children,
  showEnvironmentBadge = true,
}: SuperAdminAuthShellProps) {
  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <aside
        className="hidden flex-col justify-between p-14 text-white lg:flex lg:w-[620px] lg:shrink-0"
        style={{ backgroundColor: saColors.brandBlue }}
      >
        <SoftAuthBrandHeader />
        <div className="flex flex-1 flex-col justify-center">
          <div className="max-w-[500px] space-y-4">
            <h1 className="text-[34px] font-semibold leading-[42px]">
              Operate every institution on the platform from one secure console.
            </h1>
            <p className="text-base leading-6 text-[#dbeafe]">
              Tenants, subscriptions, billing, monitoring and support — with every privileged
              action audited.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {superAdminAuthStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/20 bg-white/10 px-3 py-4 backdrop-blur-sm"
              >
                <p className="text-[22px] font-semibold leading-tight">{stat.value}</p>
                <p className="mt-1 text-[11px] leading-snug text-[#bfdbfe]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#bfdbfe]">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          Restricted system. Access is logged and monitored.
        </div>
      </aside>

      <div className="relative flex flex-1 flex-col items-center justify-center bg-white px-6 py-12">
        {showEnvironmentBadge ? (
          <span className="absolute right-8 top-8 rounded-full bg-[#f0fdf4] px-2.5 py-1 text-[11px] font-semibold text-[#16a34a]">
            PRODUCTION
          </span>
        ) : null}
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}

export function SoftAuthBrandHeader() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#1d4ed8]">
        <GraduationCap className="size-6" strokeWidth={2} />
      </div>
      <div>
        <p className="text-lg font-bold">College ERP Platform</p>
        <p className="text-[13px] text-[#bfdbfe]">Super Admin Console</p>
      </div>
    </div>
  );
}