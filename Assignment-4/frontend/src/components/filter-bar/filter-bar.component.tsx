import type { ReactNode } from "react";

import styles from "./filter-bar.module.css";

/** Panel above a list that holds search inputs and filters. */
export function FilterBar({ children }: { children: ReactNode }) {
  return <div className={styles.bar}>{children}</div>;
}
