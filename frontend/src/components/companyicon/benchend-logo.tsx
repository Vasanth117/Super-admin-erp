import type { SVGProps } from "react";

import { cn } from "@/lib/utils";

import { BENCHEND_BRAND_INK } from "@/components/companyicon/brand-colors";

/** Brand wordmark color from design export — rgb(27, 36, 48). */
export const BENCHEND_LOGO_FILL = BENCHEND_BRAND_INK;

export type BenchendLogoProps = SVGProps<SVGSVGElement> & {
  /** Accessible label; set to empty string if the logo is decorative only. */
  title?: string;
};

/**
 * benchend company wordmark (SVG text).
 * Load **Space Grotesk** in your layout for a pixel-accurate match to the source file.
 */
export function BenchendLogo({
  className,
  title = "benchend",
  width = 385,
  height = 84,
  ...props
}: BenchendLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="207.70269775390625 123.99774932861328 384.58331298828125 83.99774932861328"
      width={width}
      height={height}
      role="img"
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={cn("inline-block shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <text
        fill={BENCHEND_LOGO_FILL}
        dominantBaseline="text-after-edge"
        fontFamily='var(--font-brand), "Space Grotesk", var(--font-sans, Inter), system-ui, sans-serif'
        fontSize={84}
        fontWeight={700}
        letterSpacing="-3px"
      >
        <tspan
          x={207.70269775390625}
          y={219.13287353515625}
          textLength={384.58331298828125}
          lengthAdjust="spacingAndGlyphs"
        >
          benchend
        </tspan>
      </text>
    </svg>
  );
}