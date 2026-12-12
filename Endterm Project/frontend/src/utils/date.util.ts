const pad = (value: number): string => String(value).padStart(2, '0');

/** Date -> value for <input type="datetime-local"> in the user's time zone. */
export const toDateTimeLocalValue = (date: Date): string =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Value of <input type="datetime-local"> (local time) -> ISO string with time zone. */
export const fromDateTimeLocalValue = (value: string): string =>
    new Date(value).toISOString();

/** 'YYYY-MM-DD' (local) -> ISO of the start or the end of that day. */
export const dayBoundaryIso = (
    day: string,
    edge: 'start' | 'end',
): string | null => {
    if (!day) {
        return null;
    }
    const [year, month, date] = day.split('-').map(Number);
    const result =
        edge === 'start'
            ? new Date(year, month - 1, date, 0, 0, 0, 0)
            : new Date(year, month - 1, date, 23, 59, 59, 999);
    return Number.isNaN(result.getTime()) ? null : result.toISOString();
};

export const isValidDateTimeLocal = (value: string): boolean =>
    value !== '' && !Number.isNaN(new Date(value).getTime());

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
});

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
});

/** 'Sat, 14 Dec, 19:00' */
export const formatDateTime = (iso: string): string =>
    DATE_TIME_FORMAT.format(new Date(iso));

/** '14 Dec 2026' */
export const formatDate = (iso: string): string =>
    DATE_FORMAT.format(new Date(iso));

/** '19:00' */
export const formatTime = (iso: string): string =>
    TIME_FORMAT.format(new Date(iso));

/** '5 min ago', '3 h ago', otherwise a date. */
export const formatRelative = (iso: string, now: Date = new Date()): string => {
    const minutes = Math.round(
        (now.getTime() - new Date(iso).getTime()) / 60_000,
    );
    if (minutes < 1) {
        return 'just now';
    }
    if (minutes < 60) {
        return `${minutes} min ago`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 24) {
        return `${hours} h ago`;
    }
    return formatDate(iso);
};
