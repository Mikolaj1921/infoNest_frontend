'use client';

// ua: діалог підтвердження виходу користувача з Workspace
import { useLeaveWorkspace } from '../hooks/useLeaveWorkspace';
import type { WorkspaceMemberRole } from '@/types/member';

interface LeaveWorkspaceDialogProps {
  workspaceId: string;
  workspaceName: string;
  currentUserRole: WorkspaceMemberRole;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LeaveWorkspaceDialog = ({
  workspaceId,
  workspaceName,
  currentUserRole,
  isOpen,
  onClose,
  onSuccess,
}: LeaveWorkspaceDialogProps) => {
  const leaveWorkspace = useLeaveWorkspace();

  if (!isOpen || currentUserRole === 'Owner') return null;

  const handleLeave = () => {
    leaveWorkspace.mutate(workspaceId, {
      onSuccess: onSuccess,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !leaveWorkspace.isPending) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="leave-workspace-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900"
      >
        <h2
          id="leave-workspace-title"
          className="text-lg font-semibold text-gray-900 dark:text-gray-100"
        >
          Leave workspace
        </h2>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to leave{' '}
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {workspaceName}
          </span>
          ?
        </p>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          You will lose access to this workspace and its content.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={leaveWorkspace.isPending}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleLeave}
            disabled={leaveWorkspace.isPending}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {leaveWorkspace.isPending ? 'Leaving...' : 'Leave workspace'}
          </button>
        </div>
      </div>
    </div>
  );
};
