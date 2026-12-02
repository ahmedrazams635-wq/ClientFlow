import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { contactsApi } from '@/api/contacts';
import type { ContactListParams, ContactRequest } from '@/api/types';

export function useContacts(params: ContactListParams) {
  return useQuery({
    queryKey: ['contacts', params],
    queryFn: () => contactsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useContact(id: number | undefined) {
  return useQuery({
    queryKey: ['contacts', id],
    queryFn: () => contactsApi.get(id as number),
    enabled: id !== undefined,
  });
}

function useInvalidateContacts() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['contacts'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
}

export function useCreateContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (body: ContactRequest) => contactsApi.create(body),
    onSuccess: invalidate,
  });
}

export function useUpdateContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ContactRequest }) => contactsApi.update(id, body),
    onSuccess: invalidate,
  });
}

export function useDeleteContact() {
  const invalidate = useInvalidateContacts();
  return useMutation({
    mutationFn: (id: number) => contactsApi.remove(id),
    onSuccess: invalidate,
  });
}
