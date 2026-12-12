import { memo, type FC } from 'react';
import { apiErrorTitle, type ApiError } from '../../helpers/api-error.helper';
import { Alert } from '../alert';

type ErrorAlertProps = Readonly<{
    error: ApiError | string | null;
    onRetry?: () => void;
}>;

export const ErrorAlert: FC<ErrorAlertProps> = memo(
    ({ error, onRetry }) => {
        if (!error) {
            return null;
        }

        if (typeof error === 'string') {
            return <Alert kind="error">{error}</Alert>;
        }

        const retry =
            onRetry && error.isTemporary ? (
                <button
                    type="button"
                    className="btn btn-small"
                    onClick={onRetry}
                >
                    Try again
                </button>
            ) : undefined;

        return (
            <Alert kind="error" action={retry}>
                <strong>{apiErrorTitle(error)}.</strong> {error.message}
            </Alert>
        );
    },
);
