'use client';

// ua: компонент для керування запрошеннями до Workspace
// creation, cancellation, and display of workspace invitations

import { useMemo, useState, type FormEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCopy,
  faEnvelope,
  faLink,
  faPaperPlane,
  faTimes,
  faUserPlus,
} from '@fortawesome/free-solid-svg-icons';
import { toast } from 'sonner';

import type { WorkspaceMemberRole } from '@/types/member';
import type { CreateWorkspaceInvitationPayload } from '@/types/invitation';

import { useCreateInvitation } from '../hooks/useCreateInvitation';
import { useWorkspaceInvitations } from '../hooks/useWorkspaceInvitations';
import { useCancelInvitation } from '../hooks/useCancelInvitation';

// ua: властивості компонента
interface WorkspaceInvitationsPanelProps {
  workspaceId: string;
  currentUserRole: WorkspaceMemberRole;
}

// ua: ролі, доступні для запрошення
const invitationRoles: CreateWorkspaceInvitationPayload['role'][] = [
  'Admin',
  'Editor',
  'Viewer',
  'Guest',
];

export default function WorkspaceInvitationsPanel({
  workspaceId,
  currentUserRole,
}: WorkspaceInvitationsPanelProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] =
    useState<CreateWorkspaceInvitationPayload['role']>('Editor');
  const [invitationUrl, setInvitationUrl] = useState('');

  // ua: запрошення доступні лише Owner та Admin
  const canManageInvitations =
    currentUserRole === 'Owner' || currentUserRole === 'Admin';

  const {
    data: invitations = [],
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useWorkspaceInvitations(workspaceId);

  const createInvitation = useCreateInvitation();
  const cancelInvitation = useCancelInvitation();

  // ua: розділяємо активні та прострочені запрошення
  const { pendingInvitations, expiredInvitations } = useMemo(() => {
    return {
      pendingInvitations: invitations.filter(
        (invitation) => invitation.status === 'PENDING',
      ),
      expiredInvitations: invitations.filter(
        (invitation) => invitation.status === 'EXPIRED',
      ),
    };
  }, [invitations]);

  if (!canManageInvitations) {
    return null;
  }

  // ua: створення нового запрошення
  const handleCreateInvitation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      toast.error('Please enter an email address.');
      return;
    }

    // ua: очищуємо попереднє посилання перед новим запитом
    setInvitationUrl('');

    createInvitation.mutate(
      {
        workspaceId,
        payload: {
          email: normalizedEmail,
          role,
        },
      },
      {
        onSuccess: (result) => {
          setInvitationUrl(result.invitationUrl);
          setEmail('');
        },
      },
    );
  };

  // ua: копіювання посилання на запрошення
  const handleCopyInvitationLink = async () => {
    if (!invitationUrl) return;

    try {
      const absoluteUrl = new URL(
        invitationUrl,
        window.location.origin,
      ).toString();

      await navigator.clipboard.writeText(absoluteUrl);
      toast.success('Invitation link copied!');
    } catch {
      toast.error('Unable to copy the invitation link.');
    }
  };

  // ua: скасування запрошення
  const handleCancelInvitation = (invitationId: string) => {
    cancelInvitation.mutate({
      workspaceId,
      invitationId,
    });
  };

  // ua: форматування дати завершення терміну дії
  const formatExpirationDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Unknown date';
    }

    return new Intl.DateTimeFormat('en', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsedDate);
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
          <FontAwesomeIcon icon={faUserPlus} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Workspace Invitations
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Invite people to collaborate in this workspace.
          </p>
        </div>
      </div>

      {/* ua: форма створення запрошення */}
      <form onSubmit={handleCreateInvitation} className="space-y-4">
        <div>
          <label
            htmlFor="invitation-email"
            className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Email address
          </label>

          <div className="relative">
            <FontAwesomeIcon
              icon={faEnvelope}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              id="invitation-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              required
              disabled={createInvitation.isPending}
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:ring-blue-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="invitation-role"
            className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Workspace role
          </label>

          <select
            id="invitation-role"
            value={role}
            onChange={(event) =>
              setRole(
                event.target.value as CreateWorkspaceInvitationPayload['role'],
              )
            }
            disabled={createInvitation.isPending}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:ring-blue-900"
          >
            {invitationRoles.map((invitationRole) => (
              <option key={invitationRole} value={invitationRole}>
                {invitationRole}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={createInvitation.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FontAwesomeIcon icon={faPaperPlane} />
          {createInvitation.isPending ? 'Creating...' : 'Create invitation'}
        </button>
      </form>

      {/* ua: згенероване посилання */}
      {invitationUrl && (
        <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/30">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-800 dark:text-blue-300">
            <FontAwesomeIcon icon={faLink} />
            Invitation link
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              readOnly
              value={
                typeof window !== 'undefined'
                  ? new URL(invitationUrl, window.location.origin).toString()
                  : invitationUrl
              }
              className="min-w-0 flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-blue-800 dark:bg-gray-800 dark:text-gray-200"
            />

            <button
              type="button"
              onClick={handleCopyInvitationLink}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <FontAwesomeIcon icon={faCopy} />
              Copy link
            </button>
          </div>

          <p className="mt-2 text-xs text-blue-700 dark:text-blue-400">
            Share this link with the invited person.
          </p>
        </div>
      )}

      {/* ua: список очікуваних запрошень */}
      <div className="mt-7 border-t border-gray-200 pt-5 dark:border-gray-700">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Pending invitations
          </h3>

          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {pendingInvitations.length}
          </span>
        </div>

        {isLoading && (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading invitations...
          </p>
        )}

        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-5 text-center dark:border-red-900 dark:bg-red-950/20">
            <p className="text-sm text-red-600 dark:text-red-400">
              Unable to load workspace invitations.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="mt-3 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              {isRefetching ? 'Retrying...' : 'Try again'}
            </button>
          </div>
        )}

        {!isLoading && !isError && pendingInvitations.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center dark:border-gray-600">
            <FontAwesomeIcon
              icon={faEnvelope}
              className="mb-2 text-2xl text-gray-400"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No pending invitations.
            </p>
          </div>
        )}

        {!isLoading && !isError && pendingInvitations.length > 0 && (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {pendingInvitations.map((invitation) => {
              const isCancelling =
                cancelInvitation.isPending &&
                cancelInvitation.variables?.invitationId === invitation.id;

              return (
                <div
                  key={invitation.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium text-gray-900 dark:text-white">
                      {invitation.email}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>Role: {invitation.role}</span>
                      <span>
                        Expires: {formatExpirationDate(invitation.expiresAt)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCancelInvitation(invitation.id)}
                    disabled={isCancelling}
                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40 sm:self-center"
                  >
                    <FontAwesomeIcon icon={faTimes} />
                    {isCancelling ? 'Cancelling...' : 'Cancel'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ua: окремий список прострочених запрошень */}
        {!isLoading && !isError && expiredInvitations.length > 0 && (
          <div className="mt-6 border-t border-gray-200 pt-5 dark:border-gray-700">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Expired invitations
              </h4>

              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                {expiredInvitations.length}
              </span>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {expiredInvitations.map((invitation) => (
                <div key={invitation.id} className="py-3">
                  <p className="break-all text-sm font-medium text-gray-500 dark:text-gray-400">
                    {invitation.email}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                    <span>Role: {invitation.role}</span>
                    <span>
                      Expired: {formatExpirationDate(invitation.expiresAt)}
                    </span>
                    <span className="font-medium text-amber-600 dark:text-amber-400">
                      Expired
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
