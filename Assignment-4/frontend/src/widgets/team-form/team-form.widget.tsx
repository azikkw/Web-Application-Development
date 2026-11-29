import { useState, type FormEvent } from "react";

import { ErrorAlert } from "../../components/error-alert";
import { FormField } from "../../components/form-field";
import { TEAM_LIMITS } from "../../constants/team.constants";
import { useFormSubmit } from "../../hooks/use-form-submit.hook";
import type { Team, TeamInput } from "../../types/team.types";
import { initialTeamValues, toTeamInput, validateTeam, type TeamFormValues } from "./helpers/team-form.helper";
import { useLeagueOptions } from "./hooks/use-league-options.hook";

interface TeamFormProps {
  initial?: Team;
  /** Preselected league when creating a team from a filtered list. */
  defaultLeagueId?: number | null;
  onSubmit: (data: TeamInput) => Promise<void>;
  onCancel: () => void;
}

export function TeamForm({ initial, defaultLeagueId, onSubmit, onCancel }: TeamFormProps) {
  const leagues = useLeagueOptions();
  const [values, setValues] = useState<TeamFormValues>(() => initialTeamValues(initial, defaultLeagueId));
  const { submitting, fieldErrors, formError, submit } = useFormSubmit();

  const set = (field: keyof TeamFormValues) => (value: string) => setValues((v) => ({ ...v, [field]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit(validateTeam(values), () => onSubmit(toTeamInput(values)));
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && <ErrorAlert error={formError} />}
      {leagues.error && <ErrorAlert error={leagues.error} onRetry={leagues.reload} />}
      <FormField label="Name" error={fieldErrors.name}>
        <input value={values.name} maxLength={255} onChange={(e) => set("name")(e.target.value)} autoFocus />
      </FormField>
      <div className="form-row">
        <FormField label="City" error={fieldErrors.city}>
          <input value={values.city} maxLength={100} onChange={(e) => set("city")(e.target.value)} />
        </FormField>
        <FormField
          label="Founded"
          error={fieldErrors.founded_year}
          hint={`Optional, ${TEAM_LIMITS.minFoundedYear}–${TEAM_LIMITS.maxFoundedYear}`}
        >
          <input inputMode="numeric" value={values.founded} onChange={(e) => set("founded")(e.target.value)} />
        </FormField>
      </div>
      <FormField label="League" error={fieldErrors.league_id}>
        <select value={values.leagueId} onChange={(e) => set("leagueId")(e.target.value)} disabled={leagues.loading}>
          <option value="">{leagues.loading ? "Loading leagues…" : "Choose a league"}</option>
          {leagues.data?.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name} ({l.country})
            </option>
          ))}
        </select>
      </FormField>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : initial ? "Save changes" : "Create team"}
        </button>
      </div>
    </form>
  );
}
