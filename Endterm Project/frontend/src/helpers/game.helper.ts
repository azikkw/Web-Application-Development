import { CURRENCY } from '../constants/game.constants';
import type { Game } from '../types/game.types';

export const priceLabel = (price: number): string =>
    price === 0 ? 'Free' : `${price.toLocaleString('en-US')} ${CURRENCY}`;

export const durationLabel = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) {
        return `${rest} min`;
    }
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
};

export const spotsLabel = (game: Game): string => {
    if (game.spots_left === 0) {
        return 'Full';
    }
    return game.spots_left === 1
        ? '1 spot left'
        : `${game.spots_left} spots left`;
};

export type GameBadge = Readonly<{
    label: string;
    tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
}>;

/** The single most important state of a game, for the badge on cards and the game page. */
export const gameStateBadge = (game: Game): GameBadge => {
    if (game.status === 'cancelled') {
        return { label: 'Cancelled', tone: 'danger' };
    }
    if (game.is_past) {
        return { label: 'Finished', tone: 'neutral' };
    }
    if (game.status === 'closed') {
        return { label: 'Registration closed', tone: 'warning' };
    }
    if (game.spots_left === 0) {
        return { label: 'Full', tone: 'warning' };
    }
    return { label: 'Open', tone: 'success' };
};

/** Why the current user cannot join, or null when joining is possible. */
export const joinBlockReason = (game: Game): string | null => {
    if (game.is_joined) {
        return 'You are already in this game';
    }
    if (game.status === 'cancelled') {
        return 'This game is cancelled';
    }
    if (game.is_past) {
        return 'This game has already started';
    }
    if (game.status === 'closed') {
        return 'Registration is closed';
    }
    if (game.spots_left === 0) {
        return 'No spots left';
    }
    return null;
};

/** The organizer can change a game until it starts or is cancelled. */
export const isGameEditable = (game: Game): boolean =>
    game.status !== 'cancelled' && !game.is_past;
