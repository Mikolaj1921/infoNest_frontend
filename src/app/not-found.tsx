// 404 page - not found page
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCompass, faHouse } from '@fortawesome/free-solid-svg-icons';

// component
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card text-primary">
        <FontAwesomeIcon icon={faCompass} className="text-3xl" />
      </div>

      <h1 className="text-8xl font-bold tracking-tight text-primary/20 sm:text-9xl">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        The page you are looking for does not exist, may have been moved, or is
        no longer available.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:opacity-90"
      >
        <FontAwesomeIcon icon={faHouse} />
        Come back Home
      </Link>
    </main>
  );
}
