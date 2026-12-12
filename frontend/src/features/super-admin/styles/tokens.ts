/** Super Admin design tokens — aligned with Figma 01 – Design System (Inter, 1440 shell). */

export const SA_SIDEBAR_WIDTH = 260;
export const SA_SIDEBAR_WIDTH_EXPANDED = 260;
export const SA_SIDEBAR_WIDTH_COLLAPSED = 72;
export const SA_TOPBAR_HEIGHT = 72;

export const saColors = {
  brandBlue: "#1d4ed8",
  brandBlueBright: "#2563eb",
  brandBlueSoft: "#bfdbfe",
  brandBlueMuted: "#dbeafe",
  brandBlueTint: "#eff6ff",
  pageBg: "#f8fafc",
  surface: "#ffffff",
  border: "#e2e8f0",
  borderInput: "#cbd5e1",
  textPrimary: "#0f172a",
  textSecondary: "#64748b",
  textLabel: "#334155",
  textMuted: "#94a3b8",
  navGroup: "#8a94a3",
  navActiveBg: "#eff6ff",
  navActiveText: "#1d4ed8",
  danger: "#dc2626",
  success: "#16a34a",
  successBg: "#f0fdf4",
} as const;

export const saShell = {
  sidebar:
    "flex w-[260px] shrink-0 flex-col border-r border-[#e8ecf2] bg-white",
  topbar:
    "flex h-[72px] shrink-0 items-center border-b border-[#e8ecf2] bg-white px-8",
  main: "flex-1 overflow-auto bg-[#f8fafc] px-8 py-7",
  card: "rounded-lg border border-[#e8ecf2] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
  /** Border-only token for modals and stacked cards (pair with `rounded-xl border bg-white`). */
  cardBorder: "border-[#e8ecf2]",
} as const;