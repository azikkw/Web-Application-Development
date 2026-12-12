import {
    createContext,
    startTransition,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FC,
    type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth.api';
import { setUnauthorizedHandler } from '../api/http-client.api';
import { ROUTES } from '../constants/routes.constants';
import { toApiError } from '../helpers/api-error.helper';
import { tokenStore } from '../helpers/token.helper';
import type { RegisterInput, TokenResponse, User } from '../types/user.types';

type AuthContextValue = Readonly<{
    user: User | null;
    /** True while a saved token is being checked on page load. */
    initializing: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (data: RegisterInput) => Promise<User>;
    /** Revokes the token on the server, forgets it locally and goes to the home page. */
    logout: () => Promise<void>;
    /** After a profile update. */
    setUser: (user: User) => void;
    /** After a password change: the server issues a new token. */
    applyToken: (response: TokenResponse) => void;
    /** After the account was deleted: forget everything locally and go to the home page. */
    endSession: () => void;
}>;

type AuthProviderProps = Readonly<{ children: ReactNode }>;

export type LoginLocationState = Readonly<{
    /** Where to return after logging in. */
    from?: string;
    /** Set when a logged-in user's request returned 401. */
    expired?: boolean;
}>;

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: FC<AuthProviderProps> = ({
    children,
}) => {
    const navigate = useNavigate();
    const [user, setUserState] = useState<User | null>(null);
    const [initializing, setInitializing] = useState<boolean>(
        (): boolean => tokenStore.get() !== null,
    );
    const userRef = useRef<User | null>(null);
    userRef.current = user;

    /**
     * Intentional sign-out. Leaving the page and forgetting the user happen in one transition,
     * so a protected page never renders without a user and never redirects to the login page.
     */
    const endSession = useCallback((): void => {
        tokenStore.clear();
        startTransition((): void => {
            navigate(ROUTES.HOME, { replace: true });
            setUserState(null);
        });
    }, [navigate]);

    const applyToken = useCallback((response: TokenResponse): void => {
        tokenStore.set(response.access_token);
        setUserState(response.user);
    }, []);

    // A request made with a token got 401: it expired or was revoked (logout elsewhere, password change).
    useEffect((): (() => void) => {
        setUnauthorizedHandler((): void => {
            const wasLoggedIn = userRef.current !== null;
            tokenStore.clear();
            startTransition((): void => {
                if (wasLoggedIn) {
                    const state: LoginLocationState = { expired: true };
                    navigate(ROUTES.LOGIN, { replace: true, state });
                }
                setUserState(null);
            });
        });
        return (): void => setUnauthorizedHandler(null);
    }, [navigate]);

    // Restore the session from a saved token.
    useEffect((): void => {
        if (!tokenStore.get()) {
            return;
        }
        authApi
            .me()
            .then(setUserState)
            .catch((error: unknown): void => {
                if (toApiError(error).status === 401) {
                    tokenStore.clear();
                }
            })
            .finally((): void => setInitializing(false));
    }, []);

    const login = useCallback(
        async (email: string, password: string): Promise<User> => {
            const response = await authApi.login(email, password);
            applyToken(response);
            return response.user;
        },
        [applyToken],
    );

    const register = useCallback(
        async (data: RegisterInput): Promise<User> => {
            const response = await authApi.register(data);
            applyToken(response);
            return response.user;
        },
        [applyToken],
    );

    const logout = useCallback(async (): Promise<void> => {
        try {
            await authApi.logout();
        } catch {
            // Even if the server is unreachable, the user must be logged out locally.
        } finally {
            endSession();
        }
    }, [endSession]);

    const value = useMemo<AuthContextValue>(
        (): AuthContextValue => ({
            user,
            initializing,
            login,
            register,
            logout,
            setUser: setUserState,
            applyToken,
            endSession,
        }),
        [user, initializing, login, register, logout, applyToken, endSession],
    );

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextValue => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside <AuthProvider>');
    }
    return context;
};
