import type { ReactNode } from "react";

import { cn } from "../../utils/class-names.util";
import styles from "./form-field.module.css";

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Label + input + validation error (or hint) for forms. */
export function FormField({ label, error, hint, children }: FormFieldProps) {
  return (
    <label className={cn(styles.field, error && styles.invalid)}>
      <span className={styles.label}>{label}</span>
      {children}
      {error ? <span className={styles.error}>{error}</span> : hint ? <span className={styles.hint}>{hint}</span> : null}
    </label>
  );
}
