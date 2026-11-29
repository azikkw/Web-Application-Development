import { NavLink, useNavigate } from "react-router-dom";

import { ROUTES } from "../../../../constants/routes.constants";
import { useAuth } from "../../../../contexts/auth.context";
import { cn } from "../../../../utils/class-names.util";
import styles from "./account-menu.module.css";

/** Right side of the top bar: user name and role, or log in / sign up links. */
export function AccountMenu() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className={styles.account}>
        <NavLink to={ROUTES.login} className={cn("btn btn-small btn-ghost", styles.ghost)}>
          Log in
        </NavLink>
        <NavLink to={ROUTES.register} className="btn btn-small btn-primary">
          Sign up
        </NavLink>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate(ROUTES.home);
  };

  return (
    <div className={styles.account}>
      <span className={styles.name} title={user.email}>
        {user.full_name}
        <span className={cn(styles.badge, isAdmin && styles.badgeAdmin)}>{user.role}</span>
      </span>
      <button type="button" className={cn("btn btn-small btn-ghost", styles.ghost)} onClick={handleLogout}>
        Log out
      </button>
    </div>
  );
}
