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
import { RegisterInput } from '@/validators/auth.schema';

// ua: хук для обробки реєстрації користувача
export const useRegisterMutation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthActions();

  return useMutation({
    // ua: відправлення даних реєстрації на backend
    mutationFn: (data: RegisterInput) => authService.register(data),

    // ua: обробка успішної реєстрації
    onSuccess: (responseData) => {
      setAuth(responseData.user);

      toast.success(responseData.message || 'Successfully registered!');

      const redirectTo = getSafeAuthRedirect(searchParams.get('redirect'));

      router.push(redirectTo);
    },

    // ua: обробка помилок реєстрації
    onError: (error) => {
      const message = getApiErrorMessage(error);
      toast.error(message);
    },
  });
};
