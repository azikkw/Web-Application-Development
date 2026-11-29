import { useState, type FormEvent } from "react";

import { ErrorAlert } from "../../components/error-alert";
import { FormField } from "../../components/form-field";
import { PLAYER_LIMITS, POSITIONS } from "../../constants/player.constants";
import { useFormSubmit } from "../../hooks/use-form-submit.hook";
import type { Player, PlayerInput, Position } from "../../types/player.types";
import { initialPlayerValues, toPlayerInput, validatePlayer, type PlayerFormValues } from "./helpers/player-form.helper";

interface PlayerFormProps {
  initial?: Player;
  teamName?: string;
  onSubmit: (data: PlayerInput) => Promise<void>;
  onCancel: () => void;
}

export function PlayerForm({ initial, teamName, onSubmit, onCancel }: PlayerFormProps) {
  const [values, setValues] = useState<PlayerFormValues>(() => initialPlayerValues(initial));
  const { submitting, fieldErrors, formError, submit } = useFormSubmit();

  const set = (field: keyof PlayerFormValues) => (value: string) => setValues((v) => ({ ...v, [field]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit(validatePlayer(values), () => onSubmit(toPlayerInput(values)));
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {teamName && <p className="muted">Team: {teamName}</p>}
      {formError && <ErrorAlert error={formError} />}
      <FormField label="Name" error={fieldErrors.name}>
        <input value={values.name} maxLength={255} onChange={(e) => set("name")(e.target.value)} autoFocus />
      </FormField>
      <FormField label="Position" error={fieldErrors.position}>
        <select value={values.position} onChange={(e) => set("position")(e.target.value as Position | "")}>
          <option value="">Choose a position</option>
          {POSITIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label} ({p.value})
            </option>
          ))}
        </select>
      </FormField>
      <div className="form-row">
        <FormField label="Age" error={fieldErrors.age} hint={`${PLAYER_LIMITS.minAge}–${PLAYER_LIMITS.maxAge}`}>
          <input inputMode="numeric" value={values.age} onChange={(e) => set("age")(e.target.value)} />
        </FormField>
        <FormField
          label="Shirt number"
          error={fieldErrors.shirt_number}
          hint={`${PLAYER_LIMITS.minShirtNumber}–${PLAYER_LIMITS.maxShirtNumber}, unique in the team`}
        >
          <input inputMode="numeric" value={values.shirtNumber} onChange={(e) => set("shirtNumber")(e.target.value)} />
        </FormField>
      </div>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : initial ? "Save changes" : "Add player"}
        </button>
      </div>
    </form>
  );
}
