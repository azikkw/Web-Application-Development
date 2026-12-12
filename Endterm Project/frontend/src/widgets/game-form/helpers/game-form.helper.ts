import {
    DEFAULT_CAPACITY,
    DEFAULT_DURATION_MINUTES,
    GAME_LIMITS,
} from '../../../constants/game.constants';
import type {
    Game,
    GameInput,
    GameLevel,
    Sport,
} from '../../../types/game.types';
import {
    fromDateTimeLocalValue,
    isValidDateTimeLocal,
    toDateTimeLocalValue,
} from '../../../utils/date.util';
import { checkInteger, checkLength } from '../../../utils/validation.util';

/** Form values are strings, exactly what the inputs hold. */
export type GameFormValues = Readonly<{
    title: string;
    sport: Sport | '';
    level: GameLevel;
    startsAt: string;
    duration: string;
    capacity: string;
    price: string;
    venueId: string;
    description: string;
}>;

const ONE_HOUR_MS = 60 * 60 * 1000;

/** Defaults for a new game: tomorrow at 19:00. */
const defaultStart = (): string => {
    const date = new Date(Date.now() + 24 * ONE_HOUR_MS);
    date.setHours(19, 0, 0, 0);
    return toDateTimeLocalValue(date);
};

export const initialGameValues = (
    game?: Game,
    venueId?: number | null,
): GameFormValues => ({
    title: game?.title ?? '',
    sport: game?.sport ?? '',
    level: game?.level ?? 'any',
    startsAt: game
        ? toDateTimeLocalValue(new Date(game.starts_at))
        : defaultStart(),
    duration: String(game?.duration_minutes ?? DEFAULT_DURATION_MINUTES),
    capacity: String(game?.capacity ?? DEFAULT_CAPACITY),
    price: String(game?.price ?? 0),
    venueId: String(game?.venue.id ?? venueId ?? ''),
    description: game?.description ?? '',
});

/** Error keys match the API field names, so server 422 errors land on the same fields. */
export const validateGame = (
    values: GameFormValues,
    minCapacity: number,
): Readonly<Record<string, string>> => {
    const errors: Record<string, string> = {};

    const titleError = checkLength(
        values.title,
        GAME_LIMITS.MIN_TITLE_LENGTH,
        GAME_LIMITS.MAX_TITLE_LENGTH,
    );
    if (titleError) {
        errors.title = titleError;
    }
    if (!values.sport) {
        errors.sport = 'Choose a sport';
    }
    if (!isValidDateTimeLocal(values.startsAt)) {
        errors.starts_at = 'Choose a date and time';
    } else if (new Date(values.startsAt).getTime() <= Date.now()) {
        errors.starts_at = 'The game must start in the future';
    }

    const durationError = checkInteger(
        values.duration,
        GAME_LIMITS.MIN_DURATION,
        GAME_LIMITS.MAX_DURATION,
    );
    if (durationError) {
        errors.duration_minutes = durationError;
    }

    const capacityError = checkInteger(
        values.capacity,
        Math.max(GAME_LIMITS.MIN_CAPACITY, minCapacity),
        GAME_LIMITS.MAX_CAPACITY,
    );
    if (capacityError) {
        errors.capacity =
            minCapacity > GAME_LIMITS.MIN_CAPACITY &&
            Number(values.capacity) < minCapacity
                ? `${minCapacity} players have already joined`
                : capacityError;
    }

    const priceError = checkInteger(values.price, 0, GAME_LIMITS.MAX_PRICE);
    if (priceError) {
        errors.price = priceError;
    }
    if (!values.venueId) {
        errors.venue_id = 'Choose a venue';
    }
    if (values.description.trim().length > GAME_LIMITS.MAX_DESCRIPTION_LENGTH) {
        errors.description = `At most ${GAME_LIMITS.MAX_DESCRIPTION_LENGTH} characters`;
    }

    return errors;
};

export const toGameInput = (values: GameFormValues): GameInput => ({
    title: values.title.trim(),
    sport: values.sport as Sport,
    level: values.level,
    starts_at: fromDateTimeLocalValue(values.startsAt),
    duration_minutes: Number(values.duration),
    capacity: Number(values.capacity),
    price: Number(values.price),
    venue_id: Number(values.venueId),
    description: values.description.trim() || null,
});
