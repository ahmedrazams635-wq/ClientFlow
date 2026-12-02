import { apiClient } from './client';
import type { UpdateProfileRequest, UserProfileResponse } from './types';

export const usersApi = {
  getProfile: () => apiClient.get<UserProfileResponse>('/users/me').then((r) => r.data),

  updateProfile: (body: UpdateProfileRequest) =>
    apiClient.put<UserProfileResponse>('/users/me', body).then((r) => r.data),
};
