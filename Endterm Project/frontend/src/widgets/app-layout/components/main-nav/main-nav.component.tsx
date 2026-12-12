import { memo, type FC } from 'react';
import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../../../constants/routes.constants';
import { useAuth } from '../../../../contexts/auth.context';
import { cn } from '../../../../utils/class-names.util';
import styles from './main-nav.module.css';

const navClass = ({ isActive }: Readonly<{ isActive: boolean }>): string =>
    cn(styles.link, isActive && styles.active);

export const MainNav: FC = memo(() => {
    const { user } = useAuth();

    return (
        <nav className={styles.nav} aria-label="Main">
            <NavLink to={ROUTES.GAMES} end className={navClass}>
                Find games
            </NavLink>
            <NavLink to={ROUTES.VENUES} className={navClass}>
                Venues
            </NavLink>
            {user && (
                <>
                    <NavLink to={ROUTES.MY_GAMES} className={navClass}>
                        My games
                    </NavLink>
                    <NavLink to={ROUTES.GAME_NEW} className={navClass}>
                        Organize
                    </NavLink>
                </>
            )}
        </nav>
    );
});
