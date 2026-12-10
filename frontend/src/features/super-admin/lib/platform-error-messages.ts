export type PlatformErrorContent = {
  title: string;
  message: string;
  status?: number;
  code?: string;
  primaryAction?: "retry" | "sign_in" | "dismiss";
};

type ApiErrorShape = Error & {
  status?: number;
  code?: string;
  requestId?: string | null;
};

export function formatPlatformError(error: unknown): PlatformErrorContent {
  const err = error as ApiErrorShape;
  const status = err?.status;
  const code = err?.code;
  const raw = error instanceof Error ? error.message : "Something went wrong. Please try again.";

  const credentialLike =
    status === 401 ||
    code === "INVALID_CREDENTIALS" ||
    /could not validate credentials/i.test(raw) ||
    /unauthorized/i.test(raw);

  if (credentialLike) {
    return {
      title: "Sign-in required",
      message:
        "Your session has expired or is not valid. Sign in again to load this page and continue working in the Super Admin console.",
      status: 401,
      code,
      primaryAction: "sign_in",
    };
  }

  if (status === 403 || code === "FORBIDDEN") {
    return {
      title: "Access denied",
      message:
        "You do not have permission to perform this action. If you need access, contact your platform administrator.",
      status: 403,
      code,
      primaryAction: "dismiss",
    };
  }

  if (status === 404 || code === "NOT_FOUND") {
    return {
      title: "Not found",
      message: "The item you requested is missing or may have been removed. Refresh the page or go back and try again.",
      status: 404,
      code,
      primaryAction: "dismiss",
    };
  }

  if (status === 0) {
    return {
      title: "Cannot reach server",
      message: raw.includes("reach the server")
        ? raw
        : "We could not connect to the API. Check that the backend is running on port 8002 and your network connection is stable.",
      status: 0,
      primaryAction: "retry",
    };
  }

  if (status === 422 || code === "VALIDATION_ERROR") {
    return {
      title: "Check your input",
      message: raw || "One or more fields are invalid. Review the form and try again.",
      status: 422,
      code,
      primaryAction: "dismiss",
    };
  }

  if (status && status >= 500) {
    return {
      title: "Server error",
      message:
        "The server encountered a problem. Wait a moment and try again. If this keeps happening, contact your technical team.",
      status,
      code,
      primaryAction: "retry",
    };
  }

  return {
    title: "Could not complete request",
    message: humanizeRawMessage(raw),
    status,
    code,
    primaryAction: "retry",
  };
}

function humanizeRawMessage(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("Request failed (")) {
    return "We could not load or save data. Please try again.";
  }
  if (trimmed === "Could not validate credentials") {
    return "Your session has expired. Sign in again to continue.";
  }
  return trimmed;
}