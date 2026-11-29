import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { AuthCard } from "../../components/auth-card";
import { ErrorAlert } from "../../components/error-alert";
import { FormField } from "../../components/form-field";
import { PASSWORD_MIN_LENGTH } from "../../constants/auth.constants";
import { ROUTES } from "../../constants/routes.constants";
import { useAuth } from "../../contexts/auth.context";
import { useToast } from "../../contexts/toast.context";
import { useFormSubmit } from "../../hooks/use-form-submit.hook";
import { isBlank, isEmail } from "../../utils/validation.util";

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const { submitting, fieldErrors, formError, submit } = useFormSubmit();

  if (user) return <Navigate to={ROUTES.home} replace />;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (isBlank(fullName)) errors.full_name = "Name is required";
    if (isBlank(email)) errors.email = "Email is required";
    else if (!isEmail(email)) errors.email = "Enter a valid email address";
    if (password.length < PASSWORD_MIN_LENGTH) errors.password = `At least ${PASSWORD_MIN_LENGTH} characters`;
    if (confirm !== password) errors.confirm = "Passwords do not match";

    void submit(errors, async () => {
      const created = await register({ email: email.trim(), full_name: fullName.trim(), password });
      toast.success(`Welcome, ${created.full_name}!`);
      navigate(ROUTES.teams, { replace: true });
    });
  };

  return (
    <AuthCard
      title="Create an account"
      description="Sign up to keep a list of the teams you follow."
      footer={
        <>
          Already have an account? <Link to={ROUTES.login}>Log in</Link>
        </>
      }
    >
      {formError && <ErrorAlert error={formError} />}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Your name" error={fieldErrors.full_name}>
          <input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoFocus />
        </FormField>
        <FormField label="Email" error={fieldErrors.email}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormField>
        <FormField label="Password" error={fieldErrors.password} hint={`At least ${PASSWORD_MIN_LENGTH} characters`}>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </FormField>
        <FormField label="Repeat password" error={fieldErrors.confirm}>
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </FormField>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Creating account…" : "Sign up"}
        </button>
      </form>
    </AuthCard>
  );
}
