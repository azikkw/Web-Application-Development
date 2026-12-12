import {
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthCard } from '../../components/auth-card';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import { ROUTES } from '../../constants/routes.constants';
import { SKILL_LEVELS, USER_LIMITS } from '../../constants/user.constants';
import { useAuth, type LoginLocationState } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useDocumentTitle } from '../../hooks/use-document-title.hook';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import type { SkillLevel } from '../../types/user.types';
import { checkLength, isBlank, isEmail } from '../../utils/validation.util';

type RegisterValues = Readonly<{
    full_name: string;
    email: string;
    skill_level: SkillLevel;
    password: string;
    confirm: string;
}>;

type FieldElement = HTMLInputElement | HTMLSelectElement;

const INITIAL_VALUES: RegisterValues = {
    full_name: '',
    email: '',
    skill_level: 'beginner',
    password: '',
    confirm: '',
};

const validateRegister = (
    values: RegisterValues,
): Readonly<Record<string, string>> => {
    const errors: Record<string, string> = {};
    const nameError = checkLength(
        values.full_name,
        USER_LIMITS.MIN_NAME_LENGTH,
        USER_LIMITS.MAX_NAME_LENGTH,
    );
    if (nameError) {
        errors.full_name = nameError;
    }
    if (isBlank(values.email)) {
        errors.email = 'Email is required';
    } else if (!isEmail(values.email)) {
        errors.email = 'Enter a valid email address';
    }
    if (values.password.length < USER_LIMITS.MIN_PASSWORD_LENGTH) {
        errors.password = `At least ${USER_LIMITS.MIN_PASSWORD_LENGTH} characters`;
    }
    if (values.confirm !== values.password) {
        errors.confirm = 'Passwords do not match';
    }
    return errors;
};

export const RegisterPage: FC = () => {
    const { register } = useAuth();
    const toast = useToast();
    const state = (useLocation().state ?? {}) as LoginLocationState;
    const [values, setValues] = useState<RegisterValues>(INITIAL_VALUES);
    const { submitting, fieldErrors, formError, submit } = useFormSubmit();
    useDocumentTitle('Sign up');

    const handleChange = useCallback(
        (event: ChangeEvent<FieldElement>): void => {
            const { name, value } = event.target;
            setValues(
                (current): RegisterValues => ({ ...current, [name]: value }),
            );
        },
        [],
    );

    const handleSubmit = useCallback(
        (event: FormEvent): void => {
            event.preventDefault();
            void submit(validateRegister(values), async (): Promise<void> => {
                const user = await register({
                    email: values.email.trim(),
                    full_name: values.full_name.trim(),
                    skill_level: values.skill_level,
                    password: values.password,
                });
                // GuestOnly redirects as soon as the user is set.
                toast.success(`Welcome to PickUp, ${user.full_name}!`);
            });
        },
        [submit, values, register, toast],
    );

    return (
        <AuthCard
            title="Create your account"
            description="Free, and it takes half a minute."
            footer={
                <>
                    Already have an account?{' '}
                    <Link to={ROUTES.LOGIN} state={state}>
                        Log in
                    </Link>
                </>
            }
        >
            {formError && <ErrorAlert error={formError} />}

            <form className="form" onSubmit={handleSubmit} noValidate>
                <FormField label="Your name" error={fieldErrors.full_name}>
                    <input
                        name="full_name"
                        autoComplete="name"
                        value={values.full_name}
                        maxLength={USER_LIMITS.MAX_NAME_LENGTH}
                        onChange={handleChange}
                        autoFocus
                    />
                </FormField>
                <FormField label="Email" error={fieldErrors.email}>
                    <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={handleChange}
                    />
                </FormField>
                <FormField
                    label="Your level"
                    error={fieldErrors.skill_level}
                    hint="Helps organizers put together balanced teams"
                >
                    <select
                        name="skill_level"
                        value={values.skill_level}
                        onChange={handleChange}
                    >
                        {SKILL_LEVELS.map(
                            (level) => (
                                <option key={level.value} value={level.value}>
                                    {level.label}
                                </option>
                            ),
                        )}
                    </select>
                </FormField>
                <div className="form-row">
                    <FormField
                        label="Password"
                        error={fieldErrors.password}
                        hint={`At least ${USER_LIMITS.MIN_PASSWORD_LENGTH} characters`}
                    >
                        <input
                            type="password"
                            name="password"
                            autoComplete="new-password"
                            value={values.password}
                            onChange={handleChange}
                        />
                    </FormField>
                    <FormField
                        label="Repeat password"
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
                <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={submitting}
                >
                    {submitting ? 'Creating account…' : 'Sign up'}
                </button>
            </form>
        </AuthCard>
    );
};
