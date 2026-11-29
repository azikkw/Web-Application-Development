import { apiErrorTitle, type ApiError } from "../../helpers/api-error.helper";
import { Alert } from "../alert";

interface ErrorAlertProps {
  /** A plain string (form errors) or an ApiError from a request. */
  error: ApiError | string | null;
  /** Shown as "Try again" only when the error may be temporary. */
  onRetry?: () => void;
}

export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  if (!error) return null;

  if (typeof error === "string") {
    return <Alert kind="error">{error}</Alert>;
  }

  const retry =
    onRetry && error.isTemporary ? (
      <button type="button" className="btn btn-small" onClick={onRetry}>
        Try again
      </button>
    ) : undefined;

  return (
    <Alert kind="error" action={retry}>
      <strong>{apiErrorTitle(error)}.</strong> {error.message}
    </Alert>
  );
}
