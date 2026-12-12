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
import { SKILL_LEVELS, USER_LIMITS } from '../../constants/user.constants';
import { useAuth } from '../../contexts/auth.context';
import { useToast } from '../../contexts/toast.context';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import type { SkillLevel, User } from '../../types/user.types';
import { checkLength } from '../../utils/validation.util';

type ProfileFormProps = Readonly<{ user: User }>;

type ProfileValues = Readonly<{
    full_name: string;
    skill_level: SkillLevel;
    bio: string;
}>;

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const validateProfile = (
    values: ProfileValues,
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
    if (values.bio.trim().length > USER_LIMITS.MAX_BIO_LENGTH) {
        errors.bio = `At most ${USER_LIMITS.MAX_BIO_LENGTH} characters`;
    }
    return errors;
};

export const ProfileForm: FC<ProfileFormProps> = memo(
    ({ user }: ProfileFormProps) => {
        const { setUser } = useAuth();
        const toast = useToast();
        const [values, setValues] = useState<ProfileValues>({
            full_name: user.full_name,
            skill_level: user.skill_level,
            bio: user.bio ?? '',
        });
        const { submitting, fieldErrors, formError, submit } = useFormSubmit();

        const handleChange = useCallback(
            (event: ChangeEvent<FieldElement>): void => {
                const { name, value } = event.target;
                setValues(
                    (current): ProfileValues => ({ ...current, [name]: value }),
                );
            },
            [],
        );

        const handleSubmit = useCallback(
            (event: FormEvent): void => {
                event.preventDefault();
                void submit(
                    validateProfile(values),
                    async (): Promise<void> => {
                        const updated = await usersApi.updateProfile({
                            full_name: values.full_name.trim(),
                            skill_level: values.skill_level,
                            bio: values.bio.trim() || null,
                        });
                        setUser(updated);
                        toast.success('Profile saved');
                    },
                );
            },
            [submit, values, setUser, toast],
        );

        return (
            <form className="form" onSubmit={handleSubmit} noValidate>
                {formError && <ErrorAlert error={formError} />}
                <FormField
                    label="Email"
                    hint="Used to log in; it cannot be changed"
                >
                    <input value={user.email} disabled />
                </FormField>
                <div className="form-row">
                    <FormField label="Name" error={fieldErrors.full_name}>
                        <input
                            name="full_name"
                            value={values.full_name}
                            maxLength={USER_LIMITS.MAX_NAME_LENGTH}
                            onChange={handleChange}
                        />
                    </FormField>
                    <FormField
                        label="Skill level"
                        error={fieldErrors.skill_level}
                    >
                        <select
                            name="skill_level"
                            value={values.skill_level}
                            onChange={handleChange}
                        >
                            {SKILL_LEVELS.map(
                                (level) => (
                                    <option
                                        key={level.value}
                                        value={level.value}
                                    >
                                        {level.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </FormField>
                </div>
                <FormField
                    label="About you"
                    error={fieldErrors.bio}
                    hint="Optional: position, favorite sport"
                >
                    <textarea
                        name="bio"
                        rows={3}
                        value={values.bio}
                        maxLength={USER_LIMITS.MAX_BIO_LENGTH}
                        onChange={handleChange}
                    />
                </FormField>
                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting}
                    >
                        {submitting ? 'Saving…' : 'Save profile'}
                    </button>
                </div>
            </form>
        );
    },
);
