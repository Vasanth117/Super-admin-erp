export type WizardValidationResult = {
  title: string;
  summary: string;
  items: string[];
  fieldErrors: Record<string, string>;
};

function required(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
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
    if (!required(d.institution_phone)) fail(fieldErrors, items, "institution_phone", "Institution contact phone");
    if (!required(d.assigned_specialist_user_id)) fail(fieldErrors, items, "assigned_specialist_user_id", "Onboarding specialist");
    const rows = (d.college_contacts as Record<string, string>[] | undefined) ?? [];
    const primary = rows.find((r) => required(r.name) && required(r.email));
    if (!primary) {
      const message = "Add at least one college contact with name and email to continue.";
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
    if (!required(d.platform_subdomain)) fail(fieldErrors, items, "platform_subdomain", "Platform subdomain");
  }

  if (stepKey === "admin_account") {
    const d = formData.admin_account ?? {};
    if (!required(d.full_name)) fail(fieldErrors, items, "full_name", "Admin full name");
    const adminEmail = d.email ?? d.work_email;
    if (!required(adminEmail)) fail(fieldErrors, items, "email", "Admin work email");
  }

  if (!items.length) return null;

  return {
    title: "Complete required fields to continue",
    summary: "Fill in every item marked with * on this step, then select Continue for the next step.",
    items,
    fieldErrors,
  };
}