import { STORAGE_KEYS } from "../constants/storage.constants";
import { safeStorage } from "../utils/storage.util";

/** Where the JWT access token lives between page reloads. */
export const tokenStore = {
  get: () => safeStorage.get(STORAGE_KEYS.token),
  set: (token: string) => safeStorage.set(STORAGE_KEYS.token, token),
  clear: () => safeStorage.remove(STORAGE_KEYS.token),
};
