import type { ReactNode } from "react";

import { cn } from "../../utils/class-names.util";
import styles from "./alert.module.css";

interface AlertProps {
  kind: "error" | "info";
  children: ReactNode;
  action?: ReactNode;
}

export function Alert({ kind, children, action }: AlertProps) {
  return (
    <div className={cn(styles.alert, styles[kind])} role={kind === "error" ? "alert" : "status"}>
      <div>{children}</div>
      {action}
    </div>
  );
}
