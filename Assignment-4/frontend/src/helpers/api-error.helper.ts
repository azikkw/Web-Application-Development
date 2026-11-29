/**
 * Everything the app knows about errors coming from our API:
 * the ApiError class and how a failed response becomes a readable message.
 */

export class ApiError extends Error {
  readonly status: number;
  /** Validation messages by field name, filled for 422 responses. */
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  /** The request never reached the server (offline, DNS, server down). */
  get isNetworkError(): boolean {
    return this.status === 0;
  }

  /** Worth retrying: network problems and 5xx errors. */
  get isTemporary(): boolean {
    return this.isNetworkError || this.status >= 500;
  }
}

export const NETWORK_ERROR_MESSAGE =
  "Cannot reach the server. Check your connection and that the backend is running.";

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError(0, error instanceof Error ? error.message : "Unexpected error");
}

function defaultMessage(status: number): string {
  if (status === 400) return "The request is invalid.";
  if (status === 401) return "Please log in to continue.";
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "The requested item was not found.";
  if (status === 409) return "This conflicts with existing data.";
  if (status >= 500) return "The server had a problem. Please try again later.";
  return `Request failed with status ${status}.`;
}

/** Pydantic prefixes custom validator messages with "Value error, ". */
function cleanValidationMessage(message: string): string {
  return message.replace(/^Value error, /, "");
}

/** Our API always answers errors with `{ "detail": string | ValidationItem[] }`. */
export function apiErrorFromResponse(status: number, body: unknown): ApiError {
  const detail = body && typeof body === "object" ? (body as { detail?: unknown }).detail : undefined;

  if (status === 422 && Array.isArray(detail)) {
    const fieldErrors: Record<string, string> = {};
    for (const item of detail as { loc?: unknown[]; msg?: string }[]) {
      const loc = Array.isArray(item.loc) ? item.loc : [];
      const field = loc.length > 0 ? String(loc[loc.length - 1]) : "form";
      if (!fieldErrors[field]) {
        fieldErrors[field] = cleanValidationMessage(item.msg ?? "Invalid value");
      }
    }
    return new ApiError(422, "Please fix the highlighted fields.", fieldErrors);
  }

  if (typeof detail === "string") {
    return new ApiError(status, detail);
  }

  return new ApiError(status, defaultMessage(status));
}

/** Short heading for an error banner. */
export function apiErrorTitle(error: ApiError): string {
  if (error.isNetworkError) return "Connection problem";
  if (error.status === 404) return "Not found";
  if (error.status === 403) return "Access denied";
  if (error.status >= 500) return "Server error";
  return "Request failed";
}
