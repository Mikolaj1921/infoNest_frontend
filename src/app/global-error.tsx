'use client';

// ua: обробник критичних помилок кореневого layout (critical error boundary)

import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRotateRight,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // logs
  // ua: логування критичних помилок тільки в dev
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Critical application error:', error);
    }
  }, [error]);

  return (
    <html lang="uk" className="dark">
      <body className="min-h-screen bg-background text-foreground">
        <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <FontAwesomeIcon
              icon={faTriangleExclamation}
              className="text-3xl"
            />
          </div>

          <h1 className="text-2xl font-bold">Critical application error</h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Something unexpected happened while loading the application. Please
            try again.
          </p>

          <button
            type="button"
            onClick={reset}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
          >
            <FontAwesomeIcon icon={faRotateRight} />
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
