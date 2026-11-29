import { useCallback, useState } from "react";

import { toApiError } from "../helpers/api-error.helper";
import { hasErrors } from "../utils/validation.util";

/**
 * Shared submit logic for forms: client-side validation first, then the request.
 * Server 422 errors are shown next to the matching fields, other errors above the form.
 */
export function useFormSubmit() {
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const submit = useCallback(async (clientErrors: Record<string, string>, action: () => Promise<void>) => {
    setFormError(null);
    setFieldErrors(clientErrors);
    if (hasErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      await action();
    } catch (error) {
      const apiError = toApiError(error);
      setFieldErrors(apiError.fieldErrors);
      setFormError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { submitting, fieldErrors, formError, submit };
}
