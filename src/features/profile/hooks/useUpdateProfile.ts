'use client';

// ua: хук для оновлення персональних даних користувача

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { authService, type UpdateProfileDTO } from '@/services/auth.service';
import { useAuthStore } from '@/store/useAuthStore';
import { handleGlobalError } from '@/utils/error-handler';

export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: (dto: UpdateProfileDTO) => authService.updateProfile(dto),

    onSuccess: (updatedUser) => {
      // ua: синхронізуємо оновлені дані користувача в Auth Store
      useAuthStore.getState().actions.setAuth(updatedUser);

      toast.success('Profile updated successfully!');
    },

    onError: (error) => handleGlobalError(error),
  });
};
