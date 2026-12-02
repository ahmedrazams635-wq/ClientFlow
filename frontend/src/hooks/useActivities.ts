import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { activitiesApi } from '@/api/activities';
import type { ActivityListParams, ActivityRequest } from '@/api/types';

export function useActivities(params: ActivityListParams) {
  return useQuery({
    queryKey: ['activities', params],
    queryFn: () => activitiesApi.list(params),
    placeholderData: (prev) => prev,
  });
}

function useInvalidateActivities() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['activities'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({
    mutationFn: (body: ActivityRequest) => activitiesApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdateActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ActivityRequest }) => activitiesApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteActivity() {
  const invalidate = useInvalidateActivities();
  return useMutation({
    mutationFn: (id: number) => activitiesApi.remove(id),
    onSuccess: invalidate,
  });
}
