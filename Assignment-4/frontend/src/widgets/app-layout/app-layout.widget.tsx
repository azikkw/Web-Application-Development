import { NavLink, Outlet } from "react-router-dom";

import { ROUTES } from "../../constants/routes.constants";
import styles from "./app-layout.module.css";
import { AccountMenu } from "./components/account-menu";
import { MainNav } from "./components/main-nav";

/** Page shell: top bar with navigation and account, the current page, footer. */
export function AppLayout() {
  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <NavLink to={ROUTES.home} className={styles.brand}>
            Football Hub
          </NavLink>
          <MainNav />
          <AccountMenu />
        </div>
      </header>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
