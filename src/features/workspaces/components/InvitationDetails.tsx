'use client';

// ua: публічна сторінка перегляду та обробки запрошення до Workspace
// invitation details page

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faEnvelope,
  faTimes,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';

import { invitationService } from '@/services/invitation.service';
import {
  useAuthUser,
  useIsAuthenticated,
  useIsAuthLoading,
} from '@/store/useAuthStore';

import { useAcceptInvitation } from '../hooks/useAcceptInvitation';
import { useDeclineInvitation } from '../hooks/useDeclineInvitation';

interface InvitationDetailsProps {
  token: string;
}

export default function InvitationDetails({ token }: InvitationDetailsProps) {
  const [isDeclined, setIsDeclined] = useState(false);

  const user = useAuthUser();
  const isAuthenticated = useIsAuthenticated();
  const isAuthLoading = useIsAuthLoading();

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

  const acceptInvitation = useAcceptInvitation();
  const declineInvitation = useDeclineInvitation();

  if (isLoading || isAuthLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading invitation...
        </p>
      </main>
    );
  }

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

  const isEmailMatch =
    user?.email?.trim().toLowerCase() === invitation.email.trim().toLowerCase();

  const isPending = invitation.status === 'PENDING';

  const handleAccept = () => {
    acceptInvitation.mutate({
      token,
      workspaceId: invitation.workspaceId,
    });
  };

  const handleDecline = () => {
    declineInvitation.mutate(
      { token },
      {
        onSuccess: () => setIsDeclined(true),
      },
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <section className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-8">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
            <FontAwesomeIcon icon={faUsers} />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Workspace invitation
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            You have been invited to join a workspace.
          </p>
        </div>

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
              {invitation.email}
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
              {new Intl.DateTimeFormat('en', {
                dateStyle: 'medium',
              }).format(new Date(invitation.expiresAt))}
            </p>
          </div>
        </div>

        {isDeclined && (
          <div className="mt-6 rounded-lg bg-gray-100 p-4 text-center text-sm text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            You declined this invitation.
          </div>
        )}

        {!isPending && !isDeclined && (
          <div className="mt-6 rounded-lg bg-gray-100 p-4 text-center text-sm text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {invitation.status === 'ACCEPTED' &&
              'This invitation has already been accepted.'}
            {invitation.status === 'DECLINED' &&
              'This invitation has been declined.'}
            {invitation.status === 'EXPIRED' && 'This invitation has expired.'}
            {invitation.status === 'CANCELLED' &&
              'This invitation has been cancelled.'}
          </div>
        )}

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

        {isPending && isAuthenticated && !isEmailMatch && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
            <p className="text-sm text-amber-800 dark:text-amber-300">
              This invitation was sent to a different email address. Please sign
              in with <strong>{invitation.email}</strong>.
            </p>
          </div>
        )}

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
