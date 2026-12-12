import {
    memo,
    useCallback,
    useMemo,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import {
    GAME_LEVELS,
    GAME_LIMITS,
    SPORTS,
} from '../../constants/game.constants';
import { ROUTES } from '../../constants/routes.constants';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import type { Game, GameInput } from '../../types/game.types';
import { toDateTimeLocalValue } from '../../utils/date.util';
import {
    initialGameValues,
    toGameInput,
    validateGame,
    type GameFormValues,
} from './helpers/game-form.helper';
import { useVenueOptions } from './hooks/use-venue-options.hook';

type GameFormProps = Readonly<{
    /** The game being edited; empty when creating a new one. */
    initial?: Game;
    /** Preselected venue when creating a game from a venue's page. */
    defaultVenueId?: number | null;
    submitLabel: string;
    onSubmit: (data: GameInput) => Promise<void>;
    onCancel: () => void;
}>;

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export const GameForm: FC<GameFormProps> = memo(
    ({
        initial,
        defaultVenueId,
        submitLabel,
        onSubmit,
        onCancel,
    }: GameFormProps) => {
        const venues = useVenueOptions();
        const [values, setValues] = useState<GameFormValues>(
            (): GameFormValues => initialGameValues(initial, defaultVenueId),
        );
        const { submitting, fieldErrors, formError, submit } = useFormSubmit();
        const minCapacity = initial?.players_count ?? 1;
        const minStart = useMemo(
            (): string => toDateTimeLocalValue(new Date()),
            [],
        );

        const handleChange = useCallback(
            (event: ChangeEvent<FieldElement>): void => {
                const { name, value } = event.target;
                setValues(
                    (current): GameFormValues => ({
                        ...current,
                        [name]: value,
                    }),
                );
            },
            [],
        );

        const handleSubmit = useCallback(
            (event: FormEvent): void => {
                event.preventDefault();
                void submit(
                    validateGame(values, minCapacity),
                    (): Promise<void> => onSubmit(toGameInput(values)),
                );
            },
            [submit, values, minCapacity, onSubmit],
        );

        const noVenues = venues.data !== null && venues.data.length === 0;

        return (
            <form className="form" onSubmit={handleSubmit} noValidate>
                {formError && <ErrorAlert error={formError} />}
                {venues.error && (
                    <ErrorAlert error={venues.error} onRetry={venues.reload} />
                )}

                <FormField
                    label="Title"
                    error={fieldErrors.title}
                    hint="e.g. Friday evening 5×5"
                >
                    <input
                        name="title"
                        value={values.title}
                        maxLength={GAME_LIMITS.MAX_TITLE_LENGTH}
                        onChange={handleChange}
                        autoFocus
                    />
                </FormField>

                <div className="form-row">
                    <FormField label="Sport" error={fieldErrors.sport}>
                        <select
                            name="sport"
                            value={values.sport}
                            onChange={handleChange}
                        >
                            <option value="">Choose a sport</option>
                            {SPORTS.map(
                                (sport) => (
                                    <option
                                        key={sport.value}
                                        value={sport.value}
                                    >
                                        {sport.icon} {sport.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </FormField>
                    <FormField label="Level" error={fieldErrors.level}>
                        <select
                            name="level"
                            value={values.level}
                            onChange={handleChange}
                        >
                            {GAME_LEVELS.map(
                                (level) => (
                                    <option
                                        key={level.value}
                                        value={level.value}
                                    >
                                        {level.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </FormField>
                </div>

                <FormField label="Venue" error={fieldErrors.venue_id}>
                    <select
                        name="venueId"
                        value={values.venueId}
                        onChange={handleChange}
                        disabled={venues.loading}
                    >
                        <option value="">
                            {venues.loading
                                ? 'Loading venues…'
                                : 'Choose a venue'}
                        </option>
                        {venues.data?.map(
                            (venue) => (
                                <option key={venue.id} value={venue.id}>
                                    {venue.name} — {venue.district}
                                </option>
                            ),
                        )}
                    </select>
                </FormField>
                {noVenues && (
                    <p className="muted">
                        There are no venues yet.{' '}
                        <Link to={ROUTES.VENUES}>Add a venue</Link> first, then
                        come back.
                    </p>
                )}

                <div className="form-row">
                    <FormField label="Starts at" error={fieldErrors.starts_at}>
                        <input
                            type="datetime-local"
                            name="startsAt"
                            value={values.startsAt}
                            min={minStart}
                            onChange={handleChange}
                        />
                    </FormField>
                    <FormField
                        label="Duration, minutes"
                        error={fieldErrors.duration_minutes}
                        hint={`${GAME_LIMITS.MIN_DURATION}–${GAME_LIMITS.MAX_DURATION}`}
                    >
                        <input
                            name="duration"
                            inputMode="numeric"
                            value={values.duration}
                            onChange={handleChange}
                        />
                    </FormField>
                </div>

                <div className="form-row">
                    <FormField
                        label="Players in total"
                        error={fieldErrors.capacity}
                        hint={`You are one of them · ${GAME_LIMITS.MIN_CAPACITY}–${GAME_LIMITS.MAX_CAPACITY}`}
                    >
                        <input
                            name="capacity"
                            inputMode="numeric"
                            value={values.capacity}
                            onChange={handleChange}
                        />
                    </FormField>
                    <FormField
                        label="Price per player, ₸"
                        error={fieldErrors.price}
                        hint="0 means free"
                    >
                        <input
                            name="price"
                            inputMode="numeric"
                            value={values.price}
                            onChange={handleChange}
                        />
                    </FormField>
                </div>

                <FormField
                    label="Description"
                    error={fieldErrors.description}
                    hint="Optional: rules, what to bring, how to find the pitch"
                >
                    <textarea
                        name="description"
                        rows={4}
                        value={values.description}
                        maxLength={GAME_LIMITS.MAX_DESCRIPTION_LENGTH}
                        onChange={handleChange}
                    />
                </FormField>

                <div className="form-actions">
                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting}
                    >
                        {submitting ? 'Saving…' : submitLabel}
                    </button>
                </div>
            </form>
        );
    },
);
