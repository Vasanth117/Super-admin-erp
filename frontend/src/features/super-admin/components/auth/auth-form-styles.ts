import { cn } from "@/lib/utils";

/** Shared field styles for Super Admin authentication screens (Figma 02). */
export const authFieldClassName = cn(
  "h-10 w-full rounded-lg border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f172a]",
  "placeholder:text-[#94a3b8]",
  "transition-[border-color,box-shadow]",
  "focus-visible:border-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/15",
  "disabled:cursor-not-allowed disabled:bg-[#f8fafc] disabled:opacity-70",
  "aria-invalid:border-[#dc2626] aria-invalid:ring-2 aria-invalid:ring-[#dc2626]/15",
  "aria-invalid:focus-visible:border-[#dc2626] aria-invalid:focus-visible:ring-2 aria-invalid:focus-visible:ring-[#dc2626]/15",
);

export const authPrimaryButtonClassName = cn(
  "flex h-10 w-full min-w-0 items-center justify-center rounded-lg px-4",
  "border border-transparent bg-[#2563eb] text-sm font-medium text-white",
  "shadow-none transition-colors",
  "hover:bg-[#1d4ed8] active:translate-y-0",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/35",
  "disabled:pointer-events-none disabled:opacity-60",
);

export const authOutlineButtonClassName = cn(
  "flex h-10 w-full min-w-0 items-center justify-center rounded-lg px-4",
  "border border-[#cbd5e1] bg-white text-sm font-medium text-[#0f172a]",
  "shadow-none transition-colors",
  "hover:bg-[#f8fafc] active:translate-y-0",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/20",
  "disabled:pointer-events-none disabled:opacity-60",
);

export const authIconToggleClassName = cn(
  "absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md",
  "text-[#64748b] transition-colors",
  "hover:bg-[#f1f5f9] hover:text-[#334155]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/25",
);