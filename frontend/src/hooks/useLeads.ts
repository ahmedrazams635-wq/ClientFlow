import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '@/api/leads';
import type { LeadListParams, LeadRequest, LeadStatusUpdateRequest } from '@/api/types';

export function useLeads(params: LeadListParams) {
  return useQuery({
    queryKey: ['leads', params],
    queryFn: () => leadsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useLead(id: number | undefined) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: () => leadsApi.get(id as number),
    enabled: id !== undefined,
  });
}

function useInvalidateLeads() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['leads'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateLead() {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: (body: LeadRequest) => leadsApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdateLead() {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: LeadRequest }) => leadsApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useUpdateLeadStatus() {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: LeadStatusUpdateRequest }) =>
      leadsApi.updateStatus(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteLead() {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: (id: number) => leadsApi.remove(id),
    onSuccess: invalidate,
  });
}
