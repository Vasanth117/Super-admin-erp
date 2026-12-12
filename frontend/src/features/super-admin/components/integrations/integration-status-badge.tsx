import type { IntegrationStatusTone } from "@/features/super-admin/types/platform-integrations-page";
import { cn } from "@/lib/utils";

const toneStyles: Record<
  IntegrationStatusTone,
  { wrap: string; dot: string; text: string }
> = {
  connected: {
    wrap: "bg-[#f0fdf4]",
    dot: "bg-[#22c55e]",
    text: "text-[#15803d]",
  },
  degraded: {
    wrap: "bg-[#fffbeb]",
    dot: "bg-[#f59e0b]",
    text: "text-[#b45309]",
  },
  not_connected: {
    wrap: "bg-[#f1f5f9]",
    dot: "bg-[#94a3b8]",
    text: "text-[#475569]",
  },
};

export function IntegrationStatusBadge({
  label,
  tone,
}: {
  label: string;
  tone: IntegrationStatusTone;
}) {
  const styles = toneStyles[tone];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full py-[3px] pl-2 pr-2.5 text-xs font-medium",
        styles.wrap,
        styles.text,
      )}
    >
      <span className={cn("size-1.5 rounded-full", styles.dot)} aria-hidden />
      {label}
    </span>
  );
}