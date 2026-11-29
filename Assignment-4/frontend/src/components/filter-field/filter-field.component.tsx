import type { ReactNode } from "react";

import { cn } from "../../utils/class-names.util";
import styles from "./filter-field.module.css";

interface FilterFieldProps {
  label: string;
  children: ReactNode;
  narrow?: boolean;
}

/** One labelled control inside a FilterBar. */
export function FilterField({ label, children, narrow = false }: FilterFieldProps) {
  return (
    <label className={cn(styles.field, narrow && styles.narrow)}>
      <span>{label}</span>
      {children}
    </label>
  );
}
