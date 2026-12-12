/**
 * The single place where the app talks HTTP:
 *  - adds the JWT token to every request,
 *  - turns every failure (network, 4xx, 5xx) into an ApiError,
 *  - tells the auth layer when a logged-in user's token stops working (401).
 */
import {
    ApiError,
    apiErrorFromResponse,
    NETWORK_ERROR_MESSAGE,
} from '../helpers/api-error.helper';
import { tokenStore } from '../helpers/token.helper';
import { buildQueryString, type QueryParams } from '../utils/query-string.util';

const API_PREFIX = '/api';

let unauthorizedHandler: (() => void) | null = null;

/** Registered by the auth context: what to do when a request with a token gets 401. */
export const setUnauthorizedHandler = (handler: (() => void) | null): void => {
    unauthorizedHandler = handler;
};

type RequestOptions = Readonly<{
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    query?: QueryParams;
}>;

export const apiRequest = async <T>(
    path: string,
    { method = 'GET', body, query }: RequestOptions = {},
): Promise<T> => {
    const token = tokenStore.get();
    const headers: Record<string, string> = { Accept: 'application/json' };

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
        response = await fetch(
            `${API_PREFIX}${path}${buildQueryString(query)}`,
            {
                method,
                headers,
                body: body !== undefined ? JSON.stringify(body) : undefined,
            },
        );
    } catch {
        throw new ApiError(0, NETWORK_ERROR_MESSAGE);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    // Error pages from a proxy (e.g. 502 from nginx) are HTML, so JSON parsing may fail.
    const data: unknown = await response.json().catch((): null => null);

    if (response.ok) {
        return data as T;
    }

    if (response.status === 401 && token && unauthorizedHandler) {
        unauthorizedHandler();
    }

    throw apiErrorFromResponse(response.status, data);
};
