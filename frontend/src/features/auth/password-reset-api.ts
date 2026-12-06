import { AuthApiError } from "@/features/auth/auth-api-error";
import { parseResponseJson } from "@/lib/api/parse-response-body";

/** Platform operator password reset — requires backend `POST /auth/password-reset/request`. */
export async function requestPasswordReset(email: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/auth/password-reset/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to reach the server. Check your connection and try again.");
  }

  const parsed = await parseResponseJson<{ message?: string; code?: string }>(response);

  if (parsed.ok && response.ok) {
    return;
  }

  const payload = parsed.ok ? parsed.data : null;
  throw new AuthApiError(
    payload?.message ?? "Could not request a password reset.",
    { code: payload?.code, status: response.status },
  );
}

export async function acceptPasswordReset(input: {
  token: string;
  password: string;
}): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/auth/password-reset/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to reach the server. Check your connection and try again.");
  }

  const parsed = await parseResponseJson<{ message?: string; code?: string }>(response);

  if (parsed.ok && response.ok) {
    return;
  }

  const payload = parsed.ok ? parsed.data : null;
  throw new AuthApiError(
    payload?.message ?? "Could not update your password.",
    { code: payload?.code, status: response.status },
  );
}