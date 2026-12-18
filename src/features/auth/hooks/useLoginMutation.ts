'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

// services
import { authService } from '@/services/auth.service';

// zustand store
import { useAuthActions } from '@/store/useAuthStore';

// utils & validators
import { getApiErrorMessage } from '@/utils/api-error';
import { getSafeAuthRedirect } from '@/utils/auth-redirect';
import { LoginInput } from '@/validators/auth.schema';

// ua: хук для обробки авторизації користувача
export const useLoginMutation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthActions();

  return useMutation({
    // ua: відправлення даних авторизації на backend
    mutationFn: (data: LoginInput) => authService.login(data),

    // ua: обробка успішної авторизації
    onSuccess: (responseData) => {
      setAuth(responseData.user);

      toast.success(responseData.message || 'Successfully logged in!');

      const redirectTo = getSafeAuthRedirect(searchParams.get('redirect'));

      router.push(redirectTo);
    },

    // ua: обробка помилок авторизації
    onError: (error) => {
      const message = getApiErrorMessage(error);
      toast.error(message);
    },
  });
};
