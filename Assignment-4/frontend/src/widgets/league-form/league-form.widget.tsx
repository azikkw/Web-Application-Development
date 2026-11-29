import { useState, type FormEvent } from "react";

import { ErrorAlert } from "../../components/error-alert";
import { FormField } from "../../components/form-field";
import { useFormSubmit } from "../../hooks/use-form-submit.hook";
import type { League, LeagueInput } from "../../types/league.types";
import { initialLeagueValues, toLeagueInput, validateLeague, type LeagueFormValues } from "./helpers/league-form.helper";

interface LeagueFormProps {
  initial?: League;
  onSubmit: (data: LeagueInput) => Promise<void>;
  onCancel: () => void;
}

export function LeagueForm({ initial, onSubmit, onCancel }: LeagueFormProps) {
  const [values, setValues] = useState<LeagueFormValues>(() => initialLeagueValues(initial));
  const { submitting, fieldErrors, formError, submit } = useFormSubmit();

  const set = (field: keyof LeagueFormValues) => (value: string) => setValues((v) => ({ ...v, [field]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit(validateLeague(values), () => onSubmit(toLeagueInput(values)));
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && <ErrorAlert error={formError} />}
      <FormField label="Name" error={fieldErrors.name}>
        <input value={values.name} maxLength={255} onChange={(e) => set("name")(e.target.value)} autoFocus />
      </FormField>
      <FormField label="Country" error={fieldErrors.country}>
        <input value={values.country} maxLength={100} onChange={(e) => set("country")(e.target.value)} />
      </FormField>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : initial ? "Save changes" : "Create league"}
        </button>
      </div>
    </form>
  );
}
