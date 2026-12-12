import {
    memo,
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { usersApi } from '../../api/users.api';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import { USER_LIMITS } from '../../constants/user.constants';
import { useAuth } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';

type PasswordValues = Readonly<{
    current_password: string;
    new_password: string;
    confirm: string;
}>;

const EMPTY_VALUES: PasswordValues = {
    current_password: '',
    new_password: '',
    confirm: '',
};

const validatePasswords = (
    values: PasswordValues,
): Readonly<Record<string, string>> => {
    const errors: Record<string, string> = {};
    if (!values.current_password) {
        errors.current_password = 'Enter your current password';
    }
    if (values.new_password.length < USER_LIMITS.MIN_PASSWORD_LENGTH) {
        errors.new_password = `At least ${USER_LIMITS.MIN_PASSWORD_LENGTH} characters`;
    } else if (values.new_password === values.current_password) {
        errors.new_password = 'Must be different from the current password';
    }
    if (values.confirm !== values.new_password) {
        errors.confirm = 'Passwords do not match';
    }
    return errors;
};

/** Changing the password logs out every other session; this one gets a fresh token. */
export const PasswordForm: FC = memo(() => {
    const { applyToken } = useAuth();
    const toast = useToast();
    const [values, setValues] = useState<PasswordValues>(EMPTY_VALUES);
    const { submitting, fieldErrors, formError, submit } = useFormSubmit();

    const handleChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>): void => {
            const { name, value } = event.target;
            setValues(
                (current): PasswordValues => ({ ...current, [name]: value }),
            );
        },
        [],
    );

    const handleSubmit = useCallback(
        (event: FormEvent): void => {
            event.preventDefault();
            void submit(validatePasswords(values), async (): Promise<void> => {
                applyToken(
                    await usersApi.changePassword({
                        current_password: values.current_password,
                        new_password: values.new_password,
                    }),
                );
                setValues(EMPTY_VALUES);
                toast.success(
                    'Password changed. Other devices have been logged out.',
                );
            });
        },
        [submit, values, applyToken, toast],
    );

    return (
        <form className="form" onSubmit={handleSubmit} noValidate>
            {formError && <ErrorAlert error={formError} />}
            <FormField
                label="Current password"
                error={fieldErrors.current_password}
            >
                <input
                    type="password"
                    name="current_password"
                    autoComplete="current-password"
                    value={values.current_password}
                    onChange={handleChange}
                />
            </FormField>
            <div className="form-row">
                <FormField
                    label="New password"
                    error={fieldErrors.new_password}
                    hint={`At least ${USER_LIMITS.MIN_PASSWORD_LENGTH} characters`}
                >
                    <input
                        type="password"
                        name="new_password"
                        autoComplete="new-password"
                        value={values.new_password}
                        onChange={handleChange}
                    />
                </FormField>
                <FormField
                    label="Repeat new password"
                    error={fieldErrors.confirm}
                >
                    <input
                        type="password"
                        name="confirm"
                        autoComplete="new-password"
                        value={values.confirm}
                        onChange={handleChange}
                    />
                </FormField>
            </div>
            <div className="form-actions">
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                >
                    {submitting ? 'Saving…' : 'Change password'}
                </button>
            </div>
        </form>
    );
});
