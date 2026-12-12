export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type User = Readonly<{
    id: number;
    email: string;
    full_name: string;
    skill_level: SkillLevel;
    bio: string | null;
    created_at: string;
}>;

/** How other users appear next to games, comments and venues. */
export type UserShort = Readonly<{
    id: number;
    full_name: string;
    skill_level: SkillLevel;
}>;

export type TokenResponse = Readonly<{
    access_token: string;
    token_type: string;
    expires_in: number;
    user: User;
}>;

export type RegisterInput = Readonly<{
    email: string;
    full_name: string;
    password: string;
    skill_level: SkillLevel;
}>;

export type ProfileInput = Readonly<{
    full_name: string;
    skill_level: SkillLevel;
    bio: string | null;
}>;

export type PasswordChangeInput = Readonly<{
    current_password: string;
    new_password: string;
}>;
