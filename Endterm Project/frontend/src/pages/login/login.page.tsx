import {
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert } from '../../components/alert';
import { AuthCard } from '../../components/auth-card';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth, type LoginLocationState } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import { isBlank, isEmail } from '../../utils/validation.util';

type LoginValues = Readonly<{ email: string; password: string }>;

const validateLogin = (
    values: LoginValues,
): Readonly<Record<string, string>> => {
    const errors: Record<string, string> = {};
    if (isBlank(values.email)) {
        errors.email = 'Email is required';
    } else if (!isEmail(values.email)) {
        errors.email = 'Enter a valid email address';
    }
    if (!values.password) {
        errors.password = 'Password is required';
    }
    return errors;
};

export const LoginPage: FC = () => {
    const { login } = useAuth();
    const toast = useToast();
    const location = useLocation();
    const state = (location.state ?? {}) as LoginLocationState;
    const [values, setValues] = useState<LoginValues>({
        email: '',
        password: '',
    });
    const { submitting, fieldErrors, formError, submit } = useFormSubmit();
    useDocumentTitle('Log in');

    const handleChange = useCallback(
        (event: ChangeEvent<HTMLInputElement>): void => {
            const { name, value } = event.target;
            setValues(
                (current): LoginValues => ({ ...current, [name]: value }),
            );
        },
        [],
    );

    const handleSubmit = useCallback(
        (event: FormEvent): void => {
            event.preventDefault();
            void submit(validateLogin(values), async (): Promise<void> => {
                // GuestOnly redirects as soon as the user is set.
                const user = await login(values.email.trim(), values.password);
                toast.success(`Welcome back, ${user.full_name}!`);
            });
        },
        [submit, values, login, toast],
    );

    return (
        <AuthCard
            title="Log in"
            description="Join games, talk to players and organize your own matches."
            footer={
                <>
                    No account yet?{' '}
                    <Link to={ROUTES.REGISTER} state={state}>
                        Sign up
                    </Link>
                </>
            }
        >
            {state.expired && (
                <Alert kind="info">
                    Your session has ended. Please log in again.
                </Alert>
            )}
            {state.from && !state.expired && (
                <Alert kind="info">Log in to continue.</Alert>
            )}
            {formError && <ErrorAlert error={formError} />}

            <form className="form" onSubmit={handleSubmit} noValidate>
                <FormField label="Email" error={fieldErrors.email}>
                    <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={handleChange}
                        autoFocus
                    />
                </FormField>
                <FormField label="Password" error={fieldErrors.password}>
                    <input
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        value={values.password}
                        onChange={handleChange}
                    />
                </FormField>
                <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={submitting}
                >
                    {submitting ? 'Logging in…' : 'Log in'}
                </button>
            </form>
        </AuthCard>
    );
};
