import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert } from "../../components/alert";
import { AuthCard } from "../../components/auth-card";
import { ErrorAlert } from "../../components/error-alert";
import { FormField } from "../../components/form-field";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useFormSubmit } from "../../hooks/use-form-submit.hook";
import { isBlank } from "../../utils/validation.util";

interface LoginLocationState {
  from?: string;
  expired?: boolean;
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const state = (useLocation().state ?? {}) as LoginLocationState;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { submitting, fieldErrors, formError, submit } = useFormSubmit();
  const redirectTo = state.from ?? ROUTES.home;

  if (user) return <Navigate to={redirectTo} replace />;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (isBlank(email)) errors.email = "Email is required";
    if (!password) errors.password = "Password is required";

    void submit(errors, async () => {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    });
  };

  return (
    <AuthCard
      title="Log in"
      description="Log in to follow teams. Admins can also manage leagues, teams and players."
      footer={
        <>
          No account yet? <Link to={ROUTES.register}>Sign up</Link>
        </>
      }
    >
      {state.expired && <Alert kind="info">Your session has expired. Please log in again.</Alert>}
      {formError && <ErrorAlert error={formError} />}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Email" error={fieldErrors.email}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </FormField>
        <FormField label="Password" error={fieldErrors.password}>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthCard>
  );
}
