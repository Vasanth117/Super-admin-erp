import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

import {
  BENCHEND_BRAND_ACCENT,
  BENCHEND_BRAND_INK,
} from "@/components/companyicon/brand-colors";

/** Primary mark color — rgb(27, 36, 48). */
export const BENCHEND_MARK_FILL = BENCHEND_BRAND_INK;

/** Accent bar — rgb(47, 107, 79). */
export const BENCHEND_MARK_ACCENT = BENCHEND_BRAND_ACCENT;

export type BenchendMarkProps = SVGProps<SVGSVGElement> & {
  title?: string;
};

/** benchend company mark (geometric icon). */
export function BenchendMark({
  className,
  title = "benchend",
  width = 128,
  height = 128,
  ...props
}: BenchendMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 102 104"
      width={width}
      height={height}
      role="img"
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={cn("inline-block shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <rect x={18} y={16} width={16} height={88} rx={8} fill={BENCHEND_MARK_FILL} />
      <rect x={18} y={16} width={84} height={16} rx={8} fill={BENCHEND_MARK_FILL} />
      <rect x={18} y={56} width={84} height={16} rx={8} fill={BENCHEND_MARK_ACCENT} />
      <rect x={86} y={56} width={16} height={48} rx={8} fill={BENCHEND_MARK_FILL} />
    </svg>
  );
}