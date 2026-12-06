export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_SUSPENDED"
  | "TENANT_NOT_FOUND"
  | "TENANT_SUSPENDED"
  | "API_UNAVAILABLE"
  | "NOT_IMPLEMENTED"
  | string;

export class AuthApiError extends Error {
  readonly code?: AuthErrorCode;
  readonly status: number;

  constructor(message: string, options?: { code?: AuthErrorCode; status?: number }) {
    super(message);
    this.name = "AuthApiError";
    this.code = options?.code;
    this.status = options?.status ?? 0;
  }
}

export function isAuthApiError(error: unknown): error is AuthApiError {
  return error instanceof AuthApiError;
}