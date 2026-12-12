import { useCallback, useState } from 'react';
import { toApiError } from '../helpers/api-error.helper';
import { hasErrors } from '../utils/validation.util';

type FieldErrors = Readonly<Record<string, string>>;

export type FormSubmit = Readonly<{
    submitting: boolean;
    fieldErrors: FieldErrors;
    formError: string | null;
    /** Validates on the client first; runs `action` only when there are no client errors. */
    submit: (
        clientErrors: FieldErrors,
        action: () => Promise<void>,
    ) => Promise<void>;
}>;

export const useFormSubmit = (): FormSubmit => {
    const [submitting, setSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);

    const submit = useCallback(
        async (
            clientErrors: FieldErrors,
            action: () => Promise<void>,
        ): Promise<void> => {
            setFormError(null);
            setFieldErrors(clientErrors);
            if (hasErrors(clientErrors)) {
                return;
            }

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
        },
        [],
    );

    return {
        submitting,
        fieldErrors,
        formError,
        submit
    };
};
