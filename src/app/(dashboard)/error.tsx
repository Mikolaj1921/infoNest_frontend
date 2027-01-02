'use client';

// ua: обробник помилок сторінок dashboard (dashboard error boundary)

import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRotateRight,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  //logs
  // ua: логування помилок dashboard тільки в development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Dashboard error:', error);
    }
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <FontAwesomeIcon icon={faTriangleExclamation} className="text-3xl" />
      </div>

      <h2 className="text-2xl font-bold text-foreground">
        Something went wrong
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        We could not load this section of infoNest. Please try again.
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
