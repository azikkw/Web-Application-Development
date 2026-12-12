import { type FC, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '../../components/spinner';
import { ROUTES } from '../../constants/routes.constants';
import { useAuth, type LoginLocationState } from '../../contexts/auth.context';

type RequireAuthProps = Readonly<{ children: ReactNode }>;

/**
 * Protects pages for logged-in users only.
 * Guests are sent to the login page and come back to the same URL (with its query) after logging in.
 */
export const RequireAuth: FC<RequireAuthProps> = ({
    children,
}) => {
    const { user, initializing } = useAuth();
    const location = useLocation();

    if (initializing) {
        return <Spinner label="Checking your session…" />;
    }

    if (!user) {
        const state: LoginLocationState = {
            from: `${location.pathname}${location.search}`,
        };
        return <Navigate to={ROUTES.LOGIN} replace state={state} />;
    }

    return children;
};
