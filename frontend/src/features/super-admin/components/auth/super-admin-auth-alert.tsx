import { AlertCircle, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

type SuperAdminAuthAlertProps = {
  variant?: "error" | "info";
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function SuperAdminAuthAlert({
  variant = "error",
  title,
  children,
  className,
}: SuperAdminAuthAlertProps) {
  const Icon = variant === "error" ? XCircle : AlertCircle;

  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border px-3 py-3 text-[13px] leading-5",
        variant === "error"
          ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
          : "border-[#bfdbfe] bg-[#eff6ff] text-[#1e3a8a]",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? "mt-0.5" : undefined}>{children}</div>
      </div>
    </div>
  );
}