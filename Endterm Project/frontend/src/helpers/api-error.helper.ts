/**
 * Everything the app knows about errors from our API:
 * the ApiError class and how a failed response becomes a readable message.
 */

export class ApiError extends Error {
    readonly status: number;
    /** Validation messages by field name, filled for 422 responses. */
    readonly fieldErrors: Readonly<Record<string, string>>;

    constructor(
        status: number,
        message: string,
        fieldErrors: Readonly<Record<string, string>> = {},
    ) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.fieldErrors = fieldErrors;
    }

    /** The request never reached the server (offline, server down). */
    get isNetworkError(): boolean {
        return this.status === 0;
    }

    /** Worth retrying: network problems and 5xx errors. */
    get isTemporary(): boolean {
        return this.isNetworkError || this.status >= 500;
    }
}

export const NETWORK_ERROR_MESSAGE =
    'Cannot reach the server. Check your connection and try again.';

export const toApiError = (error: unknown): ApiError => {
    if (error instanceof ApiError) {
        return error;
    }
    return new ApiError(
        0,
        error instanceof Error ? error.message : 'Unexpected error',
    );
};

const DEFAULT_MESSAGES: Readonly<Record<number, string>> = {
    400: 'The request is invalid.',
    401: 'Please log in to continue.',
    403: 'You do not have permission to do this.',
    404: 'The requested item was not found.',
    409: 'This conflicts with existing data.',
};

const defaultMessage = (status: number): string => {
    if (status >= 500) {
        return 'The server had a problem. Please try again later.';
    }
    return DEFAULT_MESSAGES[status] ?? `Request failed with status ${status}.`;
};

/** Pydantic prefixes custom validator messages with 'Value error, '. */
const cleanValidationMessage = (message: string): string =>
    message.replace(/^Value error, /, '');

type ValidationItem = Readonly<{ loc?: ReadonlyArray<unknown>; msg?: string }>;

/** Our API always answers errors with `{ "detail": string | ValidationItem[] }`. */
export const apiErrorFromResponse = (
    status: number,
    body: unknown,
): ApiError => {
    const detail =
        body && typeof body === 'object'
            ? (body as Readonly<{ detail?: unknown }>).detail
            : undefined;

    if (status === 422 && Array.isArray(detail)) {
        const fieldErrors: Record<string, string> = {};
        for (const item of detail as ReadonlyArray<ValidationItem>) {
            const loc = Array.isArray(item.loc) ? item.loc : [];
            const field = loc.length > 0 ? String(loc[loc.length - 1]) : 'form';
            if (!fieldErrors[field]) {
                fieldErrors[field] = cleanValidationMessage(
                    item.msg ?? 'Invalid value',
                );
            }
        }
        return new ApiError(
            422,
            'Please fix the highlighted fields.',
            fieldErrors,
        );
    }

    if (typeof detail === 'string') {
        return new ApiError(status, detail);
    }

    return new ApiError(status, defaultMessage(status));
};

/** Short heading for an error banner. */
export const apiErrorTitle = (error: ApiError): string => {
    if (error.isNetworkError) {
        return 'Connection problem';
    }
    if (error.status === 404) {
        return 'Not found';
    }
    if (error.status === 403) {
        return 'Access denied';
    }
    if (error.status >= 500) {
        return 'Server error';
    }
    return 'Request failed';
};
