import type { RegisterInput, TokenResponse, User } from "../types/user.types";
import { apiRequest } from "./http-client.api";

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<TokenResponse>("/auth/login", { method: "POST", body: { email, password } }),
  register: (data: RegisterInput) => apiRequest<User>("/auth/register", { method: "POST", body: data }),
  me: () => apiRequest<User>("/auth/me"),
};
