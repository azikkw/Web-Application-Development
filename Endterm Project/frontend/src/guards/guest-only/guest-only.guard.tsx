import { type FC, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '../../components/spinner';
import { useAuth, type LoginLocationState } from '../../contexts/auth.context';

type GuestOnlyProps = Readonly<{
    children: ReactNode;
    /** Where to go after logging in when there is no `from` in the location state. */
    fallback: string;
}>;

/**
 * Login and sign-up pages. As soon as the user is logged in (also right after submitting the form),
 * they are sent on to where they were going. This is the only place that redirects after login.
 */
export const GuestOnly: FC<GuestOnlyProps> = ({
    children,
    fallback,
}) => {
    const { user, initializing } = useAuth();
    const state = (useLocation().state ?? {}) as LoginLocationState;

    if (initializing) {
        return <Spinner label="Checking your session…" />;
    }

    if (user) {
        return <Navigate to={state.from ?? fallback} replace />;
    }

    return children;
};
