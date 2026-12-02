import { apiClient } from './client';
import type { ContactListParams, ContactRequest, ContactResponse, PageResponse } from './types';

export const contactsApi = {
  list: (params: ContactListParams) =>
    apiClient.get<PageResponse<ContactResponse>>('/contacts', { params }).then((r) => r.data),

  get: (id: number) => apiClient.get<ContactResponse>(`/contacts/${id}`).then((r) => r.data),

  create: (body: ContactRequest) =>
    apiClient.post<ContactResponse>('/contacts', body).then((r) => r.data),

  update: (id: number, body: ContactRequest) =>
    apiClient.put<ContactResponse>(`/contacts/${id}`, body).then((r) => r.data),

  remove: (id: number) => apiClient.delete<void>(`/contacts/${id}`).then((r) => r.data),
};
