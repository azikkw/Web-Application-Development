import { teamInitials } from "../../helpers/team.helper";
import { cn } from "../../utils/class-names.util";
import styles from "./team-crest.module.css";

interface TeamCrestProps {
  name: string;
  size?: "small" | "large";
}

/** Round badge with the team's initials. */
export function TeamCrest({ name, size = "large" }: TeamCrestProps) {
  return (
    <div className={cn(styles.crest, styles[size])} aria-hidden="true">
      {teamInitials(name)}
    </div>
  );
}
