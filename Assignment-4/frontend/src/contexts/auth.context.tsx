import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { authApi } from "../api/auth.api";
import { setUnauthorizedHandler } from "../api/http-client.api";
import { ROUTES } from "../constants/routes.constants";
import { toApiError } from "../helpers/api-error.helper";
import { tokenStore } from "../helpers/token.helper";
import type { RegisterInput, User } from "../types/user.types";

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  /** True while a saved token is being checked on page load. */
  initializing: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: RegisterInput) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(() => tokenStore.get() !== null);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // A request made with a token got 401: the token expired or the user was removed.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      const wasLoggedIn = userRef.current !== null;
      tokenStore.clear();
      setUser(null);
      if (wasLoggedIn) {
        navigate(ROUTES.login, { replace: true, state: { expired: true } });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  // Restore the session from a saved token.
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch((error) => {
        if (toApiError(error).status === 401) tokenStore.clear();
      })
      .finally(() => setInitializing(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    tokenStore.set(result.access_token);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(
    async (data: RegisterInput) => {
      await authApi.register(data);
      return login(data.email, data.password);
    },
    [login],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAdmin: user?.role === "admin", initializing, login, register, logout }),
    [user, initializing, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
