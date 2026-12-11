'use client';

// ua: діалог підтвердження видалення учасника Workspace
import { useRemoveMember } from '../hooks/useRemoveMember';

import type { WorkspaceMember } from '@/types/member';

interface RemoveMemberDialogProps {
  workspaceId: string;
  member: WorkspaceMember | null;
  onClose: () => void;
}

export const RemoveMemberDialog = ({
  workspaceId,
  member,
  onClose,
}: RemoveMemberDialogProps) => {
  const removeMember = useRemoveMember();

  if (!member) return null;

  const handleRemove = () => {
    removeMember.mutate(
      {
        workspaceId,
        userId: member.userId,
      },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !removeMember.isPending) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-member-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900"
      >
        <h2
          id="remove-member-title"
          className="text-lg font-semibold text-gray-900 dark:text-gray-100"
        >
          Remove member
        </h2>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to remove{' '}
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {member.user.name}
          </span>{' '}
          from this workspace?
        </p>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          This member will lose access to the workspace.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={removeMember.isPending}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleRemove}
            disabled={removeMember.isPending}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {removeMember.isPending ? 'Removing...' : 'Remove member'}
          </button>
        </div>
      </div>
    </div>
  );
};
