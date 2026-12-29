'use client';

// ua: хук для зміни пароля користувача

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { authService, type UpdatePasswordDTO } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { handleGlobalError } from '@/utils/error-handler';

export const useUpdatePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdatePasswordDTO) => authService.updatePassword(dto),

    onSuccess: () => {
      useAuthStore.getState().actions.clearAuth();
      queryClient.removeQueries();
      toast.success('Password updated successfully. Please log in again.');
    },

    onError: (error) => handleGlobalError(error),
  });
};
