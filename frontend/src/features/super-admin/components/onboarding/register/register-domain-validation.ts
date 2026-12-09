/** Match backend `validate_domain_format` in tenants/domain_utils.py */

export function normalizeHostnameInput(value: string): string {
  let v = value.trim().toLowerCase();
  if (v.startsWith("https://")) v = v.slice(8);
  else if (v.startsWith("http://")) v = v.slice(7);
  if (v.includes("/")) v = v.split("/")[0] ?? v;
  return v.replace(/\.$/, "");
}

export function isValidHostname(value: string): boolean {
  const normalized = normalizeHostnameInput(value);
  if (!normalized || normalized.length > 253 || normalized.includes("@")) return false;
  if (normalized.includes("..")) return false;
  const labelRe = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
  const labels = normalized.split(".");
  if (!labels.length) return false;
  return labels.every((label) => labelRe.test(label));
}

export const INVALID_DOMAIN_HINT =
  "Use a web address (hostname), not an email. Example: erp.college.ac.in — no @ symbol.";