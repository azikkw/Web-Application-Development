import { NavLink } from "react-router-dom";
import { ROUTES } from "../../../../constants/routes.constants";
import { useAuth } from "../../../../contexts/auth.context";
import styles from "./main-nav.module.css";

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

export function MainNav() {
  const { user, isAdmin } = useAuth();

  return (
    <nav className={styles.nav}>
      <NavLink to={ROUTES.leagues} className={navClass}>
        Leagues
      </NavLink>
      <NavLink to={ROUTES.teams} className={navClass}>
        Teams
      </NavLink>
      <NavLink to={ROUTES.players} className={navClass}>
        Players
      </NavLink>
      {user && !isAdmin && (
        <NavLink to={ROUTES.favorites} className={navClass}>
          My teams
        </NavLink>
      )}
    </nav>
  );
}
