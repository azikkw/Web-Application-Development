import { cn } from "../../utils/class-names.util";
import styles from "./favorite-button.module.css";

interface FavoriteButtonProps {
  active: boolean;
  busy: boolean;
  onClick: () => void;
  withLabel?: boolean;
}

export function FavoriteButton({ active, busy, onClick, withLabel = false }: FavoriteButtonProps) {
  const label = active ? "Remove from my teams" : "Add to my teams";
  return (
    <button
      type="button"
      className={cn(styles.button, active && styles.active)}
      onClick={onClick}
      disabled={busy}
      aria-pressed={active}
      title={label}
      aria-label={label}
    >
      <span aria-hidden="true">{active ? "★" : "☆"}</span>
      {withLabel && <span className={styles.label}>{active ? "Following" : "Follow"}</span>}
    </button>
  );
}
