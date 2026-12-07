import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

type SuperAdminPageBackLinkProps = {
  href: string;
  label: string;
  className?: string;
};

/**
 * Secondary navigation back to a list or parent screen. Styled as a compact
 * control so it reads clearly beside the sidebar collapse affordance.
 */
export function SuperAdminPageBackLink({ href, label, className }: SuperAdminPageBackLinkProps) {
  return (
    <nav
      aria-label="Back"
      className={cn(
        "flex min-h-10 items-center",
        /* Clears the sidebar collapse knob that overlaps the main column edge */
        "max-lg:pt-0 lg:pl-1",
        className,
      )}
    >
      <Link
        href={href}
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-[10px] border border-[#e2e8f0] bg-white px-3 py-2",
          "text-sm font-medium text-[#475569] shadow-[0_1px_2px_rgba(15,23,42,0.05)]",
          "transition-[color,background-color,border-color,box-shadow] duration-150",
          "hover:border-[#cbd5e1] hover:bg-[#f8fafc] hover:text-[#0f172a] hover:shadow-[0_2px_6px_rgba(15,23,42,0.06)]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]",
        )}
      >
        <span
          className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f1f5f9] text-[#64748b]"
          aria-hidden
        >
          <ChevronLeft className="size-4" strokeWidth={2.25} />
        </span>
        <span className="truncate pr-0.5">{label}</span>
      </Link>
    </nav>
  );
}