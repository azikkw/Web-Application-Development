import { useCallback, useEffect, useState, type DependencyList } from "react";

import { ApiError, toApiError } from "../helpers/api-error.helper";

interface FetchState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

/**
 * Runs `load` whenever `deps` change and keeps loading / error / data state.
 * Old data stays visible while new data is loading, so lists don't flicker.
 */
export function useFetch<T>(load: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<FetchState<T>>({ data: null, error: null, loading: true });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    load()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!cancelled) setState((s) => ({ data: s.data, error: toApiError(error), loading: false }));
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    ...state,
    reload
  };
}
