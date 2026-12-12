const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export const isBlank = (value: string): boolean => value.trim().length === 0;

export const isEmail = (value: string): boolean =>
    EMAIL_PATTERN.test(value.trim());

/** Returns an error message, or null when `raw` is a whole number in [min, max]. */
export const checkInteger = (
    raw: string,
    min: number,
    max: number,
    required = true,
): string | null => {
    if (raw.trim() === '') {
        return required ? 'This field is required' : null;
    }
    const value = Number(raw);
    if (!Number.isInteger(value)) {
        return 'Enter a whole number';
    }
    if (value < min || value > max) {
        return `Must be between ${min} and ${max}`;
    }
    return null;
};

/** Returns an error message, or null when the trimmed length is in [min, max]. */
export const checkLength = (
    value: string,
    min: number,
    max: number,
): string | null => {
    const length = value.trim().length;
    if (length === 0 && min > 0) {
        return 'This field is required';
    }
    if (length < min) {
        return `At least ${min} characters`;
    }
    if (length > max) {
        return `At most ${max} characters`;
    }
    return null;
};

export const hasErrors = (errors: Readonly<Record<string, string>>): boolean =>
    Object.keys(errors).length > 0;
