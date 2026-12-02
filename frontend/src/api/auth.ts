import { apiClient } from './client';
import type { AuthResponse, CurrentUserResponse, LoginRequest, RegisterRequest } from './types';

export const authApi = {
  register: (body: RegisterRequest) =>
    apiClient.post<AuthResponse>('/auth/register', body).then((r) => r.data),

  login: (body: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', body).then((r) => r.data),

  me: () => apiClient.get<CurrentUserResponse>('/auth/me').then((r) => r.data),
};
