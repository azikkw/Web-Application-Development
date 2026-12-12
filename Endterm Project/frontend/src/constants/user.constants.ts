import type { SkillLevel } from '../types/user.types';

export const SKILL_LEVELS: ReadonlyArray<
    Readonly<{ value: SkillLevel; label: string }>
> = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
];

/** Same limits as the backend validation. */
export const USER_LIMITS = {
    MIN_NAME_LENGTH: 2,
    MAX_NAME_LENGTH: 100,
    MIN_PASSWORD_LENGTH: 8,
    MAX_PASSWORD_LENGTH: 128,
    MAX_BIO_LENGTH: 300,
} as const;
