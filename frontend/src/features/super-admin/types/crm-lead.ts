export type SalesLeadCreatePayload = {
  lead_name: string;
  college_name: string;
  contact_person: string;
  official_email: string;
  location?: string | null;
  college_category?: string | null;
  expected_student_strength?: number | null;
  lead_source?: string | null;
  assigned_sales_rep_id?: string | null;
  interested_plan_code?: string | null;
  notes?: string;
};