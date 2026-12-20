'use client';

// ua: компонент публічної сторінки перегляду та обробки запрошення до Workspace
// invitation details page

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faEnvelope,
  faRightFromBracket,
  faTimes,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';

import { invitationService } from '@/services/invitation.service';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage } from '@/utils/api-error';

import {
  useAuthActions,
  useAuthUser,
  useIsAuthenticated,
  useIsAuthLoading,
} from '@/store/useAuthStore';

import { useAcceptInvitation } from '../hooks/useAcceptInvitation';
import { useDeclineInvitation } from '../hooks/useDeclineInvitation';

// ua: властивості компонента
interface InvitationDetailsProps {
  token: string;
}

// ua: форматування дати завершення дії запрошення
const formatExpirationDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
  }).format(parsedDate);
};

// ua: компонент публічної сторінки деталей запрошення
export default function InvitationDetails({ token }: InvitationDetailsProps) {
  // ua: локальний стан для миттєвого відображення відхилення запрошення
  const [isDeclined, setIsDeclined] = useState(false);

  // ua: дані поточного користувача та стан авторизації
  const user = useAuthUser();
  const isAuthenticated = useIsAuthenticated();
  const isAuthLoading = useIsAuthLoading();
  const { clearAuth } = useAuthActions();

  // ua: отримання інформації про запрошення за токеном
  const {
    data: invitation,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => invitationService.getInvitationByToken(token),
    enabled: Boolean(token),
    retry: false,
    staleTime: 30_000,
  });

  // ua: мутації прийняття та відхилення запрошення
  const acceptInvitation = useAcceptInvitation();
  const declineInvitation = useDeclineInvitation();

  // ua: вихід із поточного акаунта для входу під email запрошення
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),

    onSuccess: () => {
      clearAuth();

      // ua: повернення на сторінку запрошення після повторної авторизації
      const redirectUrl = `/invitations/${token}`;
      const loginUrl = `/login?redirect=${encodeURIComponent(redirectUrl)}`;

      window.location.href = loginUrl;
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });

  // ua: відображення стану завантаження
  if (isLoading || isAuthLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading invitation...
        </p>
      </main>
    );
  }

  // ua: обробка недоступного або некоректного запрошення
  if (isError || !invitation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 text-4xl text-red-500">
            <FontAwesomeIcon icon={faEnvelope} />
          </div>

          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Invitation unavailable
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            This invitation may be invalid, expired, cancelled or already used.
          </p>

          <Link
            href="/workspaces"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Go to workspaces
          </Link>
        </div>
      </main>
    );
  }

  // ua: захист від некоректної відповіді API без email запрошення
  const invitationEmail =
    typeof invitation.email === 'string'
      ? invitation.email.trim().toLowerCase()
      : '';

  if (!invitationEmail) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 text-4xl text-red-500">
            <FontAwesomeIcon icon={faEnvelope} />
          </div>

          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            Invitation unavailable
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            The invitation data is incomplete. Please contact the person who
            invited you.
          </p>

          <Link
            href="/workspaces"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Go to workspaces
          </Link>
        </div>
      </main>
    );
  }

  // ua: безпечна перевірка відповідності email поточного користувача запрошенню
  const userEmail =
    typeof user?.email === 'string' ? user.email.trim().toLowerCase() : '';

  const isEmailMatch = Boolean(
    userEmail && invitationEmail && userEmail === invitationEmail,
  );

  // ua: визначення актуального статусу запрошення
  const currentStatus = isDeclined ? 'DECLINED' : invitation.status;
  const isPending = currentStatus === 'PENDING';

  // ua: повідомлення залежно від статусу запрошення
  const statusMessages: Record<string, string> = {
    ACCEPTED: 'This invitation has already been accepted.',
    DECLINED: 'This invitation has been declined.',
    EXPIRED: 'This invitation has expired.',
    CANCELLED: 'This invitation has been cancelled.',
  };

  // ua: обробка прийняття запрошення
  const handleAccept = () => {
    if (
      !isPending ||
      !isEmailMatch ||
      acceptInvitation.isPending ||
      declineInvitation.isPending
    ) {
      return;
    }

    // ua: workspaceId отримується з membership у відповіді API після прийняття
    acceptInvitation.mutate({ token });
  };

  // ua: обробка відхилення запрошення
  const handleDecline = () => {
    if (
      !isPending ||
      !isEmailMatch ||
      declineInvitation.isPending ||
      acceptInvitation.isPending
    ) {
      return;
    }

    declineInvitation.mutate(
      { token },
      {
        onSuccess: () => setIsDeclined(true),
      },
    );
  };

  // ua: вихід із поточного акаунта
  const handleSwitchAccount = () => {
    if (logoutMutation.isPending) {
      return;
    }

    logoutMutation.mutate();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <section className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-8">
        {/* ua: іконка запрошення */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
            <FontAwesomeIcon icon={faUsers} />
          </div>
        </div>

        {/* ua: заголовок сторінки */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Workspace invitation
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            You have been invited to join a workspace.
          </p>
        </div>

        {/* ua: основна інформація про запрошення */}
        <div className="mt-7 space-y-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-700/40">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Workspace
            </p>
            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
              {invitation.workspace?.name ?? 'Workspace'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Invited email
            </p>
            <p className="mt-1 break-all text-sm text-gray-900 dark:text-white">
              {invitationEmail}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Assigned role
            </p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
              {invitation.role}
            </p>
          </div>

          {invitation.invitedBy && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Invited by
              </p>
              <p className="mt-1 text-sm text-gray-900 dark:text-white">
                {invitation.invitedBy.name}
              </p>
            </div>
          )}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Expires
            </p>
            <p className="mt-1 text-sm text-gray-900 dark:text-white">
              {formatExpirationDate(invitation.expiresAt)}
            </p>
          </div>
        </div>

        {/* ua: повідомлення про завершений стан запрошення */}
        {!isPending && (
          <div className="mt-6 rounded-lg bg-gray-100 p-4 text-center text-sm text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {statusMessages[currentStatus] ??
              'This invitation is no longer available.'}
          </div>
        )}

        {/* ua: дії для неавторизованого користувача */}
        {isPending && !isAuthenticated && (
          <div className="mt-6 space-y-3">
            <p className="text-center text-sm text-gray-600 dark:text-gray-300">
              Sign in or create an account using the invited email address to
              continue.
            </p>

            <Link
              href={`/login?redirect=${encodeURIComponent(`/invitations/${token}`)}`}
              className="flex w-full justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Log in
            </Link>

            <Link
              href={`/register?redirect=${encodeURIComponent(`/invitations/${token}`)}`}
              className="flex w-full justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Create account
            </Link>
          </div>
        )}

        {/* ua: повідомлення про невідповідність email та зміна акаунта */}
        {isPending && isAuthenticated && !isEmailMatch && (
          <div className="mt-6 space-y-4 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                Email address mismatch
              </p>

              <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
                You are currently signed in as <strong>{user?.email}</strong>.
              </p>

              <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
                This invitation was sent to{' '}
                <strong className="break-all">{invitationEmail}</strong>. Please
                switch to the account associated with this email address to
                accept the invitation.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSwitchAccount}
              disabled={logoutMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faRightFromBracket} />
              {logoutMutation.isPending ? 'Signing out...' : 'Switch account'}
            </button>
          </div>
        )}

        {/* ua: кнопки прийняття та відхилення запрошення */}
        {isPending && isAuthenticated && isEmailMatch && (
          <div className="mt-6 space-y-3">
            <p className="text-center text-sm text-gray-600 dark:text-gray-300">
              You are signed in as {user?.email}. Would you like to join this
              workspace?
            </p>

            <button
              type="button"
              onClick={handleAccept}
              disabled={
                acceptInvitation.isPending || declineInvitation.isPending
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faCheck} />
              {acceptInvitation.isPending ? 'Joining...' : 'Accept invitation'}
            </button>

            <button
              type="button"
              onClick={handleDecline}
              disabled={
                acceptInvitation.isPending || declineInvitation.isPending
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <FontAwesomeIcon icon={faTimes} />
              {declineInvitation.isPending
                ? 'Declining...'
                : 'Decline invitation'}
            </button>
          </div>
        )}

        {/* ua: повернення до списку Workspace */}
        <div className="mt-6 text-center">
          <Link
            href="/workspaces"
            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            Back to workspaces
          </Link>
        </div>
      </section>
    </main>
  );
}
