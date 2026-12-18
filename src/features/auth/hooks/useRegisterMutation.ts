'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { authService } from '@/services/auth.service';
import { useAuthActions } from '@/store/useAuthStore';
import { getApiErrorMessage } from '@/utils/api-error';
import { getSafeAuthRedirect } from '@/utils/auth-redirect';
import { RegisterInput } from '@/validators/auth.schema';

export const useRegisterMutation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthActions();

  return useMutation({
    mutationFn: (data: RegisterInput) => authService.register(data),

    onSuccess: (responseData) => {
      setAuth(responseData.user);

      toast.success(responseData.message || 'Successfully registered!');

      // ua: повернення на сторінку запрошення після реєстрації
      const redirectTo = getSafeAuthRedirect(searchParams.get('redirect'));

      router.push(redirectTo);
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
