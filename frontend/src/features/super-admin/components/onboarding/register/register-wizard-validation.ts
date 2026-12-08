import { REGISTER_STEPS } from "@/features/super-admin/components/onboarding/register/register-wizard-stepper";
import {
  INVALID_DOMAIN_HINT,
  isValidHostname,
} from "@/features/super-admin/components/onboarding/register/register-domain-validation";

export type WizardValidationResult = {
  title: string;
  summary: string;
  items: string[];
  fieldErrors: Record<string, string>;
  stepKey?: string;
  stepNumber?: number;
  stepLabel?: string;
};

function required(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function validEmail(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function fail(
  fieldErrors: Record<string, string>,
  items: string[],
  field: string,
  label: string,
): void {
  const message = `${label} is required to continue.`;
  fieldErrors[field] = message;
  items.push(message);
}

export function validateRegisterWizardStep(
  stepKey: string,
  formData: Record<string, Record<string, unknown>>,
): WizardValidationResult | null {
  const fieldErrors: Record<string, string> = {};
  const items: string[] = [];

  if (stepKey === "institution") {
    const d = formData.institution ?? {};
    if (!required(d.college_name)) fail(fieldErrors, items, "college_name", "College name");
    const code = String(d.short_code ?? "").trim();
    if (!/^[A-Za-z]{2,6}$/.test(code)) {
      const message = "Short code must be 2–6 letters to continue.";
      fieldErrors.short_code = message;
      items.push(message);
    }
    if (!required(d.institution_type)) fail(fieldErrors, items, "institution_type", "Institution type");
    if (!required(d.affiliated_university)) fail(fieldErrors, items, "affiliated_university", "Affiliated university");
    if (!required(d.address_line1)) fail(fieldErrors, items, "address_line1", "Address");
    const country = (d.country as string) ?? "IN";
    if (!required(country)) fail(fieldErrors, items, "country", "Country");
    if (!required(d.state)) {
      fail(fieldErrors, items, "state", country === "IN" ? "State" : "State / province");
    }
    if (country === "IN") {
      if (!required(d.district)) fail(fieldErrors, items, "district", "District");
    }
    if (!required(d.city)) fail(fieldErrors, items, "city", "City");
    if (!required(d.timezone)) fail(fieldErrors, items, "timezone", "Time zone");
  }

  if (stepKey === "contacts") {
    const d = formData.contacts ?? {};
    if (!required(d.institution_email)) fail(fieldErrors, items, "institution_email", "Institution email");
    else if (!validEmail(d.institution_email)) {
      const message = "Institution email must be a valid address (include @ and domain).";
      fieldErrors.institution_email = message;
      items.push(message);
    }
    if (!required(d.institution_phone)) fail(fieldErrors, items, "institution_phone", "Institution contact phone");
    if (!required(d.assigned_specialist_user_id)) fail(fieldErrors, items, "assigned_specialist_user_id", "Onboarding specialist");
    const rows = (d.college_contacts as Record<string, string>[] | undefined) ?? [];
    const primary = rows.find((r) => required(r.name) && required(r.email) && validEmail(r.email));
    if (!primary) {
      const message = "Add at least one college contact with name and a valid email to continue.";
      fieldErrors.college_contacts = message;
      items.push(message);
    }
  }

  if (stepKey === "plan") {
    const d = formData.plan ?? {};
    if (!required(d.plan_code)) {
      const message = "Select a subscription plan to continue.";
      fieldErrors.plan_code = message;
      items.push(message);
    }
  }

  if (stepKey === "domain_branding") {
    const d = formData.domain_branding ?? {};
    const sub = String(d.platform_subdomain ?? "").trim();
    if (!required(sub)) fail(fieldErrors, items, "platform_subdomain", "Platform subdomain");
    else if (!isValidHostname(sub)) {
      const message = `Platform subdomain: ${INVALID_DOMAIN_HINT}`;
      fieldErrors.platform_subdomain = message;
      items.push(message);
    }
    const custom = String(d.custom_domain ?? "").trim();
    if (custom && !isValidHostname(custom)) {
      const message = `Custom domain: ${INVALID_DOMAIN_HINT}`;
      fieldErrors.custom_domain = message;
      items.push(message);
    }
  }

  if (stepKey === "admin_account") {
    const inst = formData.institution ?? {};
    const collegeCode = String(inst.short_code ?? (formData.admin_account ?? {}).college_code ?? "").trim();
    if (!collegeCode) {
      fail(fieldErrors, items, "college_code", "College code (complete Institution step first)");
    }
    const d = formData.admin_account ?? {};
    const rows = (d.college_admins as Record<string, string>[] | undefined) ?? [];
    if (!rows.length) {
      const message = "Add at least one college administrator to continue.";
      fieldErrors.college_admins = message;
      items.push(message);
    }
    const loginIdPattern = /^[A-Za-z0-9._-]{2,64}$/;
    rows.forEach((row, index) => {
      const label = index === 0 ? "Primary administrator" : `Administrator ${index + 1}`;
      if (!required(row.full_name)) {
        const message = `${label}: full name is required.`;
        fieldErrors[`admin_full_name_${index}`] = message;
        items.push(message);
      }
      const loginId = String(row.login_id ?? "").trim();
      if (!loginIdPattern.test(loginId)) {
        const message = `${label}: login ID must be 2–64 characters (letters, numbers, . _ -).`;
        fieldErrors[`admin_login_id_${index}`] = message;
        items.push(message);
      }
      const pwd = String(row.password ?? "");
      if (pwd.length < 8) {
        const message = `${label}: password must be at least 8 characters.`;
        fieldErrors[`admin_password_${index}`] = message;
        items.push(message);
      }
      const confirm = String(row.password_confirm ?? "");
      if (pwd !== confirm) {
        const message = `${label}: password and confirmation do not match.`;
        fieldErrors[`admin_password_confirm_${index}`] = message;
        items.push(message);
      }
      const workEmail = String(row.email ?? "").trim();
      if (workEmail && !validEmail(workEmail)) {
        const message = `${label}: work email must be valid or left blank (use login ID for sign-in).`;
        fieldErrors[`admin_email_${index}`] = message;
        items.push(message);
      }
    });
  }

  if (!items.length) return null;

  return {
    title: "Complete required fields to continue",
    summary: "Fill in every item marked with * on this step, then select Continue for the next step.",
    items,
    fieldErrors,
  };
}

const SKIPPED_FULL_CHECK_STEPS = new Set(["data_import", "review"]);

export function validateAllRegisterWizardSteps(
  formData: Record<string, Record<string, unknown>>,
): WizardValidationResult | null {
  for (let i = 0; i < REGISTER_STEPS.length; i += 1) {
    const def = REGISTER_STEPS[i];
    if (SKIPPED_FULL_CHECK_STEPS.has(def.key)) continue;
    const result = validateRegisterWizardStep(def.key, formData);
    if (result) {
      return {
        ...result,
        title: "Complete registration before provisioning",
        summary: `Fix the issues on ${def.label}, then return to Review and provision again.`,
        stepKey: def.key,
        stepNumber: i + 1,
        stepLabel: def.label,
      };
    }
  }
  return null;
}

export function inferStepFromProvisionError(message: string): {
  stepNumber: number;
  stepKey: string;
  stepLabel: string;
} {
  const m = message.toLowerCase();
  let index = 0;
  if (m.includes("short code") || m.includes("college with this code") || m.includes("tenant code")) {
    index = 0;
  } else if (m.includes("domain") || m.includes("subdomain")) {
    index = 4;
  } else if (m.includes("administrator") || m.includes("login id") || m.includes("password")) {
    index = 5;
  } else if (m.includes("email")) {
    index = m.includes("institution") || m.includes("contact") ? 1 : 5;
  } else if (m.includes("specialist") || m.includes("contact phone")) {
    index = 1;
  } else if (m.includes("plan") || m.includes("subscription")) {
    index = 2;
  } else if (m.includes("address") || m.includes("college name") || m.includes("state")) {
    index = 0;
  } else {
    index = 7;
  }
  const def = REGISTER_STEPS[index] ?? REGISTER_STEPS[0];
  return { stepNumber: index + 1, stepKey: def.key, stepLabel: def.label };
}

function uniqueIssueMessages(messages: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of messages) {
    const text = raw.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

export function validationFromProvisionError(error: unknown): WizardValidationResult {
  const err = error as Error & { details?: { msg?: string; message?: string }[] };
  const message = err?.message ?? "Provisioning failed. Check all wizard steps and try again.";
  const extra =
    err.details?.map((d) => d.message ?? d.msg).filter((x): x is string => Boolean(x)) ?? [];
  const items = uniqueIssueMessages(extra.length ? [message, ...extra] : [message]);
  const target = inferStepFromProvisionError(message);
  return {
    title: "Could not provision this college",
    summary: `Fix the issue on ${target.stepLabel}, then return to Review and try Provision tenant again.`,
    items,
    fieldErrors:
      target.stepKey === "institution" && message.toLowerCase().includes("code")
        ? {
            short_code:
              "This short code is already used by another college. Choose a unique 2–6 letter code.",
          }
        : {},
    stepKey: target.stepKey,
    stepNumber: target.stepNumber,
    stepLabel: target.stepLabel,
  };
}