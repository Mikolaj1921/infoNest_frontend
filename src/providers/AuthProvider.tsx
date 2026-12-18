'use client';

// ua: Логіка перевірки сесії при завантаженні

import { useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import axios from 'axios';

// ua: authService - сервіс для роботи з API авторизації
import {
  useAuthActions,
  useIsAuthLoading,
  useIsAuthenticated,
} from '@/store/useAuthStore';
import { authService } from '@/services/auth.service';

// components
import { FullPageLoader } from '@/components/shared/FullPageLoader';
import { getSafeAuthRedirect } from '@/utils/auth-redirect';

// ua: AuthProvider - global provider для авторизації, який перевіряє куки та
// оновлює стан авторизації в Zustand
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ua: useAuthActions - хук для отримання екшенів авторизації
  const { setAuth, clearAuth } = useAuthActions();

  // ua: useIsAuthLoading - хук для отримання статусу завантаження авторизації
  const isLoading = useIsAuthLoading();

  // ua: useIsAuthenticated - хук для отримання статусу авторизації
  const isAuthenticated = useIsAuthenticated();

  // ua: при першому завантаженні перевіряємо куки та оновлюємо стан авторизації
  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await authService.getMe();
        setAuth(userData);
      } catch (error) {
        clearAuth();

        // ua: логування помилок тільки в development
        if (process.env.NODE_ENV === 'development') {
          if (axios.isAxiosError(error)) {
            if (error.response?.status !== 401) {
              console.error('Session initialization error:', error.message);
            }
          } else {
            console.error('Unexpected initialization error:', error);
          }
        }
      }
    };

    checkSession();
  }, [setAuth, clearAuth]);

  // ua: перевірка авторизації та перенаправлення
  useEffect(() => {
    if (isLoading) return;

    const isAuthPage = pathname === '/login' || pathname === '/register';

    const isPrivatePage =
      pathname.startsWith('/workspaces') || pathname.startsWith('/profile');

    // ua: якщо авторизований користувач відкриває Login/Register,
    // враховуємо маршрут повернення
    if (isAuthenticated && isAuthPage) {
      const redirectTo = getSafeAuthRedirect(searchParams.get('redirect'));

      router.replace(redirectTo);
      return;
    }

    // ua: якщо неавторизований користувач відкриває приватну сторінку
    if (!isAuthenticated && isPrivatePage) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, pathname, searchParams, router]);

  // ua: блокуємо інтерфейс лоадером під час перевірки сесії
  if (isLoading) {
    return <FullPageLoader />;
  }

  return <>{children}</>;
}
