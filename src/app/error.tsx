'use client';

// use client - мусить бути в лайві - бо це глобально

// ua: глобальна сторінка помилок для всіх компонентів, які використовують use client (on client components)
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRotateRight,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // ua: логування помилок тільки в development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Application error:', error);
    }
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <FontAwesomeIcon icon={faTriangleExclamation} className="text-3xl" />
      </div>

      <h2 className="text-2xl font-bold text-foreground">
        Something went wrong
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        An unexpected error has occurred. Please try again. If the problem
        persists, come back later.
      </p>

      <button
        type="button"
        onClick={reset}
        className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
      >
        <FontAwesomeIcon icon={faRotateRight} />
        Try Again
      </button>
    </div>
  );
}
