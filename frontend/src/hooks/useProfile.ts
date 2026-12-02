import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/users';
import type { UpdateProfileRequest } from '@/api/types';

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: usersApi.getProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateProfileRequest) => usersApi.updateProfile(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });
}
