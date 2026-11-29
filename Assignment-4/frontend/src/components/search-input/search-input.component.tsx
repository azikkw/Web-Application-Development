import { useEffect, useRef, useState } from "react";

import { useDebounce } from "../../hooks/use-debounce.hook";
import { FilterField } from "../filter-field";

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onSearch: (value: string) => void;
}

/** Search box for a FilterBar: reports the value only after the user stops typing. */
export function SearchInput({ label, placeholder, value, onSearch }: SearchInputProps) {
  const [text, setText] = useState(value);
  const debounced = useDebounce(text, 350);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debounced.trim() !== value) onSearch(debounced.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <FilterField label={label}>
      <input type="search" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} />
    </FilterField>
  );
}
