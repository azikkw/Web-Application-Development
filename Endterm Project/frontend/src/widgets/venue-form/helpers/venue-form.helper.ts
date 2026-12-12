import { VENUE_LIMITS } from '../../../constants/venue.constants';
import type { Surface, Venue, VenueInput } from '../../../types/venue.types';
import { checkLength } from '../../../utils/validation.util';

export type VenueFormValues = Readonly<{
    name: string;
    address: string;
    district: string;
    surface: Surface | '';
    description: string;
}>;

export const initialVenueValues = (venue?: Venue): VenueFormValues => ({
    name: venue?.name ?? '',
    address: venue?.address ?? '',
    district: venue?.district ?? '',
    surface: venue?.surface ?? '',
    description: venue?.description ?? '',
});

export const validateVenue = (
    values: VenueFormValues,
): Readonly<Record<string, string>> => {
    const errors: Record<string, string> = {};
    const checks: ReadonlyArray<readonly [string, string | null]> = [
        ['name', checkLength(values.name, 2, VENUE_LIMITS.MAX_NAME_LENGTH)],
        [
            'address',
            checkLength(values.address, 3, VENUE_LIMITS.MAX_ADDRESS_LENGTH),
        ],
        [
            'district',
            checkLength(values.district, 2, VENUE_LIMITS.MAX_DISTRICT_LENGTH),
        ],
    ];
    for (const [field, error] of checks) {
        if (error) {
            errors[field] = error;
        }
    }
    if (!values.surface) {
        errors.surface = 'Choose a surface';
    }
    if (
        values.description.trim().length > VENUE_LIMITS.MAX_DESCRIPTION_LENGTH
    ) {
        errors.description = `At most ${VENUE_LIMITS.MAX_DESCRIPTION_LENGTH} characters`;
    }
    return errors;
};

export const toVenueInput = (values: VenueFormValues): VenueInput => ({
    name: values.name.trim(),
    address: values.address.trim(),
    district: values.district.trim(),
    surface: values.surface as Surface,
    description: values.description.trim() || null,
});
