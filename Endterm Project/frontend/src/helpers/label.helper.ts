import {
    GAME_LEVELS,
    GAME_STATUSES,
    SPORTS,
} from '../constants/game.constants';
import { SKILL_LEVELS } from '../constants/user.constants';
import { SURFACES } from '../constants/venue.constants';
import type { GameLevel, GameStatus, Sport } from '../types/game.types';
import type { SkillLevel } from '../types/user.types';
import type { Surface } from '../types/venue.types';

const findLabel = <T extends string>(
    options: ReadonlyArray<Readonly<{ value: T; label: string }>>,
    value: T,
): string => options.find((option) => option.value === value)?.label ?? value;

export const sportLabel = (sport: Sport): string => findLabel(SPORTS, sport);

export const sportIcon = (sport: Sport): string =>
    SPORTS.find((option) => option.value === sport)?.icon ?? '';

export const levelLabel = (level: GameLevel): string =>
    findLabel(GAME_LEVELS, level);

export const statusLabel = (status: GameStatus): string =>
    findLabel(GAME_STATUSES, status);

export const skillLabel = (skill: SkillLevel): string =>
    findLabel(SKILL_LEVELS, skill);

export const surfaceLabel = (surface: Surface): string =>
    findLabel(SURFACES, surface);
