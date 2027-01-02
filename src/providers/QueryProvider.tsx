// ua: React Query Provider

'use client';

// ua: QueryProvider відповідає за налаштування та надання контексту
// для React Query у всьому додатку. Створює екземпляр QueryClient (з налаштуваннями по дефолту)

import {
  QueryClient,
  QueryClientProvider,
  QueryCache,
  MutationCache,
} from '@tanstack/react-query';
// ua: ReactQueryDevtools - дозволяє відстежувати та налагоджувати запити React Query у real time.
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';
import { handleGlobalError } from '@/utils/error-handler';

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        // ua: централізована обробка помилок запитів
        queryCache: new QueryCache({
          onError: (error, query) => {
            if (query.meta?.suppressGlobalError === true) return;

            handleGlobalError(error);
          },
        }),

        // ua: централізована обробка помилок мутацій
        mutationCache: new MutationCache({
          onError: (error, _variables, _context, mutation) => {
            if (mutation.meta?.suppressGlobalError === true) return;

            handleGlobalError(error);
          },
        }),

        // ua: по дефолту для всіх запитів React Query.
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  // ua: QueryClientProvider надає контекст для всіх компонентів, які юзає React Query.
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
