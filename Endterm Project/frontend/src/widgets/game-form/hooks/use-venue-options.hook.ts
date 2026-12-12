import { useCallback } from 'react';
import { venuesApi } from '../../../api/venues.api';
import { useFetch, type FetchState } from '../../../hooks/use-fetch.hook';
import type { Venue } from '../../../types/venue.types';

/** Venues for the "Venue" dropdown of the game form. */
export const useVenueOptions = (): FetchState<ReadonlyArray<Venue>> => {
    const load = useCallback(
        (): Promise<ReadonlyArray<Venue>> => venuesApi.all(),
        [],
    );
    return useFetch(load);
};
