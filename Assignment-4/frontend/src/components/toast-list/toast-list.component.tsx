import { cn } from "../../utils/class-names.util";
import styles from "./toast-list.module.css";

export interface ToastItem {
  id: number;
  kind: "success" | "error";
  message: string;
}

interface ToastListProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  return (
    <div className={styles.list} aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={cn(styles.toast, styles[t.kind])} role={t.kind === "error" ? "alert" : "status"}>
          <span className={styles.message}>{t.message}</span>
          <button type="button" className={styles.close} aria-label="Dismiss" onClick={() => onDismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
