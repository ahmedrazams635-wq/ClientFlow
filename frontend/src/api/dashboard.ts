import { apiClient } from './client';
import type { DashboardSummaryResponse } from './types';

export const dashboardApi = {
  summary: () =>
    apiClient.get<DashboardSummaryResponse>('/dashboard/summary').then((r) => r.data),
};
