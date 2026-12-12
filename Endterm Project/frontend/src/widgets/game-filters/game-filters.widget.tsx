import {
    memo,
    useCallback,
    type ChangeEvent,
    type FC,
} from 'react';
import { FilterBar } from '../../components/filter-bar';
import { FilterField } from '../../components/filter-field';
import { SearchInput } from '../../components/search-input';
import {
    GAME_LEVELS,
    GAME_SORT_OPTIONS,
    GAME_WHEN_OPTIONS,
    SPORTS,
} from '../../constants/game.constants';
import type { QueryChanges } from '../../hooks/use-query-params.hook';
import styles from './game-filters.module.css';

/** Filter values as they are stored in the URL. */
export type GameFilterValues = Readonly<{
    search: string;
    sport: string;
    level: string;
    when: string;
    dateFrom: string;
    dateTo: string;
    available: boolean;
    sortKey: string;
}>;

type GameFiltersProps = Readonly<{
    values: GameFilterValues;
    hasActiveFilters: boolean;
    onChange: (changes: QueryChanges) => void;
    onReset: () => void;
}>;

export const GameFilters: FC<GameFiltersProps> = memo(
    ({
        values,
        hasActiveFilters,
        onChange,
        onReset,
    }: GameFiltersProps) => {
        const handleSearch = useCallback(
            (search: string): void => onChange({ search }),
            [onChange],
        );
        const handleSelect = useCallback(
            (event: ChangeEvent<HTMLSelectElement | HTMLInputElement>): void =>
                onChange({ [event.target.name]: event.target.value }),
            [onChange],
        );
        const handleAvailable = useCallback(
            (event: ChangeEvent<HTMLInputElement>): void =>
                onChange({ available: event.target.checked }),
            [onChange],
        );

        return (
            <FilterBar>
                <SearchInput
                    label="Search"
                    placeholder="Game, venue or district…"
                    value={values.search}
                    onSearch={handleSearch}
                />
                <FilterField label="Sport">
                    <select
                        name="sport"
                        value={values.sport}
                        onChange={handleSelect}
                    >
                        <option value="">All sports</option>
                        {SPORTS.map(
                            (sport) => (
                                <option key={sport.value} value={sport.value}>
                                    {sport.icon} {sport.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                <FilterField label="Level">
                    <select
                        name="level"
                        value={values.level}
                        onChange={handleSelect}
                    >
                        <option value="">Any level</option>
                        {GAME_LEVELS.map(
                            (level) => (
                                <option key={level.value} value={level.value}>
                                    {level.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                <FilterField label="From" width="narrow">
                    <input
                        type="date"
                        name="from"
                        value={values.dateFrom}
                        onChange={handleSelect}
                    />
                </FilterField>
                <FilterField label="To" width="narrow">
                    <input
                        type="date"
                        name="to"
                        value={values.dateTo}
                        onChange={handleSelect}
                    />
                </FilterField>
                <FilterField label="When" width="narrow">
                    <select
                        name="when"
                        value={values.when}
                        onChange={handleSelect}
                    >
                        {GAME_WHEN_OPTIONS.map(
                            (option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                <FilterField label="Sort by">
                    <select
                        name="sort"
                        value={values.sortKey}
                        onChange={handleSelect}
                    >
                        {GAME_SORT_OPTIONS.map(
                            (option) => (
                                <option key={option.key} value={option.key}>
                                    {option.label}
                                </option>
                            ),
                        )}
                    </select>
                </FilterField>
                <label className={styles.checkbox}>
                    <input
                        type="checkbox"
                        checked={values.available}
                        onChange={handleAvailable}
                    />
                    Only with free spots
                </label>
                {hasActiveFilters && (
                    <button
                        type="button"
                        className="btn btn-small btn-ghost"
                        onClick={onReset}
                    >
                        Reset filters
                    </button>
                )}
            </FilterBar>
        );
    },
);
