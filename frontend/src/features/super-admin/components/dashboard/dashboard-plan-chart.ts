const PLAN_COLORS: Record<string, string> = {
  trial: "#94a3b8",
  starter: "#38bdf8",
  basic: "#0ea5e9",
  standard: "#3b82f6",
  professional: "#2563eb",
  enterprise: "#7c3aed",
  custom: "#f59e0b",
  unassigned: "#94a3b8",
};

const PLAN_LABELS: Record<string, string> = {
  trial: "Trial",
  starter: "Starter",
  basic: "Basic",
  standard: "Standard",
  professional: "Professional",
  enterprise: "Enterprise",
  custom: "Custom",
  unassigned: "Unassigned",
};

const FALLBACK_COLORS = ["#2563eb", "#7c3aed", "#38bdf8", "#f59e0b", "#64748b"];

export function planChartColor(planCode: string, index: number): string {
  const key = planCode.toLowerCase();
  return PLAN_COLORS[key] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function planDisplayLabel(planCode: string): string {
  const key = planCode.toLowerCase();
  if (PLAN_LABELS[key]) return PLAN_LABELS[key];
  return planCode.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function sortedPlanEntries(distribution: Record<string, number>): [string, number][] {
  const order = ["trial", "starter", "basic", "standard", "professional", "enterprise", "custom"];
  return Object.entries(distribution).sort(([a], [b]) => {
    const ai = order.indexOf(a.toLowerCase());
    const bi = order.indexOf(b.toLowerCase());
    const ar = ai === -1 ? order.length : ai;
    const br = bi === -1 ? order.length : bi;
    if (ar !== br) return ar - br;
    return a.localeCompare(b);
  });
}