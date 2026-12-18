'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { authService } from '@/services/auth.service';
import { useAuthActions } from '@/store/useAuthStore';
import { getApiErrorMessage } from '@/utils/api-error';
import { getSafeAuthRedirect } from '@/utils/auth-redirect';
import { LoginInput } from '@/validators/auth.schema';

export const useLoginMutation = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthActions();

  return useMutation({
    mutationFn: (data: LoginInput) => authService.login(data),

    onSuccess: (responseData) => {
      setAuth(responseData.user);

      toast.success(responseData.message || 'Successfully logged in!');

      // ua: перевірка маршруту повернення після авторизації
      const rawRedirect = searchParams.get('redirect');
      const redirectTo = getSafeAuthRedirect(rawRedirect);

      console.log('Auth redirect:', {
        currentUrl: window.location.href,
        rawRedirect,
        redirectTo,
      });

      router.push(redirectTo);
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
