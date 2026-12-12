import { memo, useCallback, useState, type FC } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Avatar } from '../../../../components/avatar';
import { ROUTES } from '../../../../constants/routes.constants';
import { useAuth } from '../../../../contexts/auth.context';
import { useToast } from '../../../../contexts/toast.context';
import styles from './account-menu.module.css';

export const AccountMenu: FC = memo(() => {
    const { user, logout } = useAuth();
    const toast = useToast();
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = useCallback(async (): Promise<void> => {
        setLoggingOut(true);
        await logout();
        setLoggingOut(false);
        toast.success('You have logged out');
    }, [logout, toast]);

    if (!user) {
        return (
            <div className={styles.account}>
                <NavLink to={ROUTES.LOGIN} className="btn btn-small btn-ghost">
                    Log in
                </NavLink>
                <NavLink
                    to={ROUTES.REGISTER}
                    className="btn btn-small btn-primary"
                >
                    Sign up
                </NavLink>
            </div>
        );
    }

    return (
        <div className={styles.account}>
            <Link
                to={ROUTES.PROFILE}
                className={styles.profile}
                title="Your profile"
            >
                <Avatar name={user.full_name} size="small" />
                <span className={styles.name}>{user.full_name}</span>
            </Link>
            <button
                type="button"
                className="btn btn-small btn-ghost"
                onClick={handleLogout}
                disabled={loggingOut}
            >
                {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
        </div>
    );
});
