import { useEffect, useRef, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Spinner } from "../../components/spinner";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";

/** Route guard for pages that only regular (non-admin) users can open, e.g. "My teams". */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isAdmin, initializing, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const handled = useRef(false);
  
  const denied = !initializing && (!user || isAdmin);

  useEffect(() => {
    if (!denied || handled.current) return;
    handled.current = true;

    if (isAdmin) {
      logout();
      toast.error("Admins can't follow teams. Please log in with a regular account.");
    } else {
      toast.error("Only logged-in users can open this page. Please log in.");
    }
  }, [denied, isAdmin, logout, toast]);

  if (initializing) return <Spinner label="Checking your session…" />;

  if (denied) return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;

  return <>{children}</>;
}
