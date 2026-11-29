export function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

export function isEmail(value: string): boolean {
  return /^\S+@\S+\.\S+$/.test(value.trim());
}

/** Returns an error message, or null when `raw` is a whole number in [min, max]. */
export function checkInteger(raw: string, min: number, max: number, required = true): string | null {
  if (raw.trim() === "") return required ? "This field is required" : null;
  const value = Number(raw);
  if (!Number.isInteger(value)) return "Enter a whole number";
  if (value < min || value > max) return `Must be between ${min} and ${max}`;
  return null;
}

export function hasErrors(errors: Record<string, string>): boolean {
  return Object.keys(errors).length > 0;
}
