import { apiClient } from './client';
import type { ActivityListParams, ActivityRequest, ActivityResponse, PageResponse } from './types';

export const activitiesApi = {
  list: (params: ActivityListParams) =>
    apiClient.get<PageResponse<ActivityResponse>>('/activities', { params }).then((r) => r.data),

  get: (id: number) => apiClient.get<ActivityResponse>(`/activities/${id}`).then((r) => r.data),

  create: (body: ActivityRequest) =>
    apiClient.post<ActivityResponse>('/activities', body).then((r) => r.data),

  update: (id: number, body: ActivityRequest) =>
    apiClient.put<ActivityResponse>(`/activities/${id}`, body).then((r) => r.data),

  remove: (id: number) => apiClient.delete<void>(`/activities/${id}`).then((r) => r.data),
};
