import { memo, type FC } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ROUTES } from '../../constants/routes.constants';
import styles from './app-layout.module.css';
import { AccountMenu } from './components/account-menu';
import { MainNav } from './components/main-nav';

export const AppLayout: FC = memo(
    () => (
        <div className={styles.app}>
            <header className={styles.topbar}>
                <div className={styles.topbarInner}>
                    <NavLink to={ROUTES.HOME} className={styles.brand}>
                        <img src='favicon.svg' alt='logo' className={styles.logo} />
                        PickUp
                    </NavLink>
                    <MainNav />
                    <AccountMenu />
                </div>
            </header>

            <main className={styles.content}>
                <Outlet />
            </main>
        </div>
    ),
);
