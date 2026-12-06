export type PasswordStrength = "weak" | "fair" | "strong";

export type PasswordRule = {
  id: string;
  label: string;
  met: boolean;
};

export function evaluatePasswordRules(password: string): PasswordRule[] {
  const hasLength = password.length >= 12;
  const hasCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumberSymbol = /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

  return [
    { id: "length", label: "At least 12 characters", met: hasLength },
    { id: "case", label: "Upper and lower case letters", met: hasCase },
    { id: "symbol", label: "A number and a symbol", met: hasNumberSymbol },
    {
      id: "history",
      label: "Not one of your last 5 passwords",
      met: password.length > 0,
    },
  ];
}

export function passwordStrength(password: string): PasswordStrength {
  const rules = evaluatePasswordRules(password);
  const met = rules.filter((r) => r.id !== "history" && r.met).length;
  if (met >= 3) return "strong";
  if (met >= 2) return "fair";
  return "weak";
}

export function strengthLabel(strength: PasswordStrength): string {
  switch (strength) {
    case "strong":
      return "Strong";
    case "fair":
      return "Fair";
    default:
      return "Weak";
  }
}

export function strengthBarClass(strength: PasswordStrength): string {
  switch (strength) {
    case "strong":
      return "w-full bg-[#16a34a]";
    case "fair":
      return "w-2/3 bg-[#eab308]";
    default:
      return "w-1/3 bg-[#dc2626]";
  }
}