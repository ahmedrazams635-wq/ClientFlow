import { apiClient } from './client';
import type {
  LeadListParams,
  LeadRequest,
  LeadResponse,
  LeadStatusUpdateRequest,
  PageResponse,
} from './types';

export const leadsApi = {
  list: (params: LeadListParams) =>
    apiClient.get<PageResponse<LeadResponse>>('/leads', { params }).then((r) => r.data),

  get: (id: number) => apiClient.get<LeadResponse>(`/leads/${id}`).then((r) => r.data),

  create: (body: LeadRequest) =>
    apiClient.post<LeadResponse>('/leads', body).then((r) => r.data),

  update: (id: number, body: LeadRequest) =>
    apiClient.put<LeadResponse>(`/leads/${id}`, body).then((r) => r.data),

  updateStatus: (id: number, body: LeadStatusUpdateRequest) =>
    apiClient.patch<LeadResponse>(`/leads/${id}/status`, body).then((r) => r.data),

  remove: (id: number) => apiClient.delete<void>(`/leads/${id}`).then((r) => r.data),
};
