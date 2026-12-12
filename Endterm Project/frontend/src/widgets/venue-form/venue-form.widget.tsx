import {
    memo,
    useCallback,
    useState,
    type ChangeEvent,
    type FC,
    type FormEvent,
} from 'react';
import { ErrorAlert } from '../../components/error-alert';
import { FormField } from '../../components/form-field';
import { SURFACES, VENUE_LIMITS } from '../../constants/venue.constants';
import { useFormSubmit } from '../../hooks/use-form-submit.hook';
import type { Venue, VenueInput } from '../../types/venue.types';
import {
    initialVenueValues,
    toVenueInput,
    validateVenue,
    type VenueFormValues,
} from './helpers/venue-form.helper';

type VenueFormProps = Readonly<{
    initial?: Venue;
    onSubmit: (data: VenueInput) => Promise<void>;
    onCancel: () => void;
}>;

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export const VenueForm: FC<VenueFormProps> = memo(
    ({ initial, onSubmit, onCancel }: VenueFormProps) => {
        const [values, setValues] = useState<VenueFormValues>(
            (): VenueFormValues => initialVenueValues(initial),
        );
        const { submitting, fieldErrors, formError, submit } = useFormSubmit();

        const handleChange = useCallback(
            (event: ChangeEvent<FieldElement>): void => {
                const { name, value } = event.target;
                setValues(
                    (current): VenueFormValues => ({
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
                    validateVenue(values),
                    (): Promise<void> => onSubmit(toVenueInput(values)),
                );
            },
            [submit, values, onSubmit],
        );

        return (
            <form className="form" onSubmit={handleSubmit} noValidate>
                {formError && <ErrorAlert error={formError} />}
                <FormField
                    label="Name"
                    error={fieldErrors.name}
                    hint="e.g. Central Stadium, pitch 2"
                >
                    <input
                        name="name"
                        value={values.name}
                        maxLength={VENUE_LIMITS.MAX_NAME_LENGTH}
                        onChange={handleChange}
                        autoFocus
                    />
                </FormField>
                <FormField label="Address" error={fieldErrors.address}>
                    <input
                        name="address"
                        value={values.address}
                        maxLength={VENUE_LIMITS.MAX_ADDRESS_LENGTH}
                        onChange={handleChange}
                    />
                </FormField>
                <div className="form-row">
                    <FormField label="District" error={fieldErrors.district}>
                        <input
                            name="district"
                            value={values.district}
                            maxLength={VENUE_LIMITS.MAX_DISTRICT_LENGTH}
                            onChange={handleChange}
                        />
                    </FormField>
                    <FormField label="Surface" error={fieldErrors.surface}>
                        <select
                            name="surface"
                            value={values.surface}
                            onChange={handleChange}
                        >
                            <option value="">Choose a surface</option>
                            {SURFACES.map(
                                (surface) => (
                                    <option
                                        key={surface.value}
                                        value={surface.value}
                                    >
                                        {surface.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </FormField>
                </div>
                <FormField
                    label="Description"
                    error={fieldErrors.description}
                    hint="Optional: lighting, changing rooms, parking"
                >
                    <textarea
                        name="description"
                        rows={3}
                        value={values.description}
                        maxLength={VENUE_LIMITS.MAX_DESCRIPTION_LENGTH}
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
                        {submitting
                            ? 'Saving…'
                            : initial
                                ? 'Save changes'
                                : 'Add venue'}
                    </button>
                </div>
            </form>
        );
    },
);
