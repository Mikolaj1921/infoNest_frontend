'use client';

// ua: спільний компонент для відображення помилок завантаження даних (error state)

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faRotateRight,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons';

// props for the ErrorState component
interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export const ErrorState = ({
  title = 'Something went wrong',
  description = 'We could not load the requested data. Please try again.',
  onRetry,
  isRetrying = false,
  className = '',
}: ErrorStateProps) => {
  return (
    <div
      role="alert"
      className={`flex min-h-[280px] w-full flex-col items-center justify-center rounded-2xl border border-border bg-card/50 p-8 text-center ${className}`}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <FontAwesomeIcon icon={faTriangleExclamation} className="text-2xl" />
      </div>

      <h2 className="text-lg font-semibold text-foreground">{title}</h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FontAwesomeIcon
            icon={faRotateRight}
            className={isRetrying ? 'animate-spin' : ''}
          />
          {isRetrying ? 'Retrying...' : 'Try Again'}
        </button>
      )}
    </div>
  );
};
