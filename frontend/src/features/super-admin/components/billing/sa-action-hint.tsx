"use client";

import type { ReactElement } from "react";

type Props = {
  /** Shown on hover and keyboard focus — keep short and action-specific. */
  hint: string;
  children: ReactElement;
};

/** Wraps a single control (e.g. button) with a hover/focus tooltip. */
export function SaActionHint({ hint, children }: Props) {
  return (
    <span className="group/sa-hint relative inline-flex max-w-full">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-[min(288px,85vw)] -translate-x-1/2 rounded-lg border border-[#334155] bg-[#0f172a] px-3 py-2.5 text-left text-xs leading-relaxed text-[#f8fafc] shadow-xl group-hover/sa-hint:block group-focus-within/sa-hint:block"
      >
        {hint}
        <span
          className="absolute left-1/2 top-full -mt-px size-0 -translate-x-1/2 border-x-[6px] border-t-[6px] border-x-transparent border-t-[#0f172a]"
          aria-hidden
        />
      </span>
    </span>
  );
}