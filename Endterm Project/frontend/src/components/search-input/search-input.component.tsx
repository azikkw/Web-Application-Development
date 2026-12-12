import {
    memo,
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FC,
} from 'react';
import { useDebounce } from '../../hooks/use-debounce.hook';
import { FilterField } from '../filter-field';

type SearchInputProps = Readonly<{
    label: string;
    placeholder: string;
    value: string;
    onSearch: (value: string) => void;
}>;

/** Search box for a FilterBar: reports the value only after the user stops typing. */
export const SearchInput: FC<SearchInputProps> = memo(
    ({
        label,
        placeholder,
        value,
        onSearch,
    }) => {
        const [text, setText] = useState(value);
        const debounced = useDebounce(text);
        const lastReported = useRef(value);

        // The URL changed from outside (e.g. "Reset filters"): show the new value.
        useEffect((): void => {
            if (value !== lastReported.current) {
                lastReported.current = value;
                setText(value);
            }
        }, [value]);

        useEffect((): void => {
            const trimmed = debounced.trim();
            if (trimmed !== lastReported.current) {
                lastReported.current = trimmed;
                onSearch(trimmed);
            }
        }, [debounced, onSearch]);

        const handleChange = (event: ChangeEvent<HTMLInputElement>): void =>
            setText(event.target.value);

        return (
            <FilterField label={label} width="wide">
                <input
                    type="search"
                    value={text}
                    placeholder={placeholder}
                    onChange={handleChange}
                />
            </FilterField>
        );
    },
);
