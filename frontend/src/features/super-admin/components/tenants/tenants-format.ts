/** Display helpers for filter values returned by the tenants page API (codes / enums). */

export function humanizeApiToken(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed
    .replace(/^next_(\d+)$/i, (_, days: string) => `Next ${days} days`)
    .replace(/^overdue$/i, "Overdue")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function optionLabel(value: string, emptyLabel: string): string {
  return value ? humanizeApiToken(value) : emptyLabel;
}