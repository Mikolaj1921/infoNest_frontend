'use client';

// ua: компонент для відображення та управління учасниками Workspace
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuthUser } from '@/store/useAuthStore';
import type { WorkspaceMember, WorkspaceMemberRole } from '@/types/member';

import { useWorkspaceMembers } from '../hooks/useWorkspaceMembers';
import { useUpdateMemberRole } from '../hooks/useUpdateMemberRole';
import { useRemoveMember } from '../hooks/useRemoveMember';

import { MemberItem } from './MemberItem';
import WorkspaceInvitationsPanel from '../../workspaces/components/WorkspaceInvitationsPanel';
import { RemoveMemberDialog } from './RemoveMemberDialog';
import { LeaveWorkspaceDialog } from './LeaveWorkspaceDialog';

interface MembersListProps {
  workspaceId: string;
  workspaceName: string;
}

export const MembersList = ({
  workspaceId,
  workspaceName,
}: MembersListProps) => {
  const router = useRouter();
  const currentUser = useAuthUser();

  const [selectedMember, setSelectedMember] = useState<WorkspaceMember | null>(
    null,
  );

  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);

  // ua: отримання учасників Workspace
  const {
    data: members = [],
    isLoading,
    isError,
    refetch,
  } = useWorkspaceMembers(workspaceId);

  // ua: хуки для зміни ролі та видалення учасника
  const updateMemberRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();

  // ua: визначення ролі поточного користувача
  const currentUserRole = useMemo(
    () => members.find((member) => member.userId === currentUser?.id)?.role,
    [members, currentUser?.id],
  );

  // ua: перевірка прав на управління учасниками
  const canManageMembers =
    currentUserRole === 'Owner' || currentUserRole === 'Admin';

  // ua: зміна ролі учасника
  const handleUpdateRole = (
    userId: string,
    role: Exclude<WorkspaceMemberRole, 'Owner'>,
  ) => {
    if (!canManageMembers) return;

    updateMemberRole.mutate({
      workspaceId,
      userId,
      payload: { role },
    });
  };

  // ua: вибір учасника для видалення
  const handleRemoveMember = (member: WorkspaceMember) => {
    if (!canManageMembers) return;

    setSelectedMember(member);
  };

  // ua: підтвердження видалення учасника
  const handleConfirmRemove = () => {
    if (!canManageMembers || !selectedMember || removeMember.isPending) return;

    removeMember.mutate(
      {
        workspaceId,
        userId: selectedMember.userId,
      },
      {
        onSuccess: () => {
          setSelectedMember(null);
        },
      },
    );
  };

  // ua: успішний вихід із Workspace
  const handleLeaveSuccess = () => {
    setIsLeaveDialogOpen(false);
    router.push('/workspaces');
  };

  // ua: стан завантаження
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex animate-pulse items-center gap-3 py-4"
          >
            <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
              <div className="h-3 w-48 rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // ua: помилка завантаження
  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 p-4 dark:border-red-900">
        <p className="text-sm text-red-600 dark:text-red-400">
          Failed to load workspace members.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-2 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          Try again
        </button>
      </div>
    );
  }

  // ua: перевірка поточного користувача та його ролі
  if (!currentUser || !currentUserRole) {
    return (
      <p className="py-4 text-sm text-gray-500 dark:text-gray-400">
        Unable to determine your workspace membership.
      </p>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Workspace members
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage members and their permissions.
          </p>
        </div>

        {currentUserRole !== 'Owner' && (
          <button
            type="button"
            onClick={() => setIsLeaveDialogOpen(true)}
            className="rounded-md border border-red-300 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
          >
            Leave workspace
          </button>
        )}
      </div>

      {/* ua: панель створення та управління запрошеннями доступна Owner/Admin */}
      {canManageMembers && (
        <WorkspaceInvitationsPanel
          workspaceId={workspaceId}
          currentUserRole={currentUserRole}
        />
      )}

      <div className="mb-3 mt-8 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          Members
        </h3>

        <span className="text-sm text-gray-500 dark:text-gray-400">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {members.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
          No workspace members found.
        </p>
      ) : (
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {members.map((member) => (
            <MemberItem
              key={member.id}
              member={member}
              currentUserId={currentUser.id}
              currentUserRole={currentUserRole}
              onUpdateRole={handleUpdateRole}
              onRemove={handleRemoveMember}
              isUpdatingRole={
                updateMemberRole.isPending &&
                updateMemberRole.variables?.userId === member.userId
              }
              isRemoving={
                removeMember.isPending &&
                removeMember.variables?.userId === member.userId
              }
            />
          ))}
        </div>
      )}

      <RemoveMemberDialog
        member={selectedMember}
        isPending={removeMember.isPending}
        onClose={() => setSelectedMember(null)}
        onConfirm={handleConfirmRemove}
      />

      <LeaveWorkspaceDialog
        workspaceId={workspaceId}
        workspaceName={workspaceName}
        currentUserRole={currentUserRole}
        isOpen={isLeaveDialogOpen}
        onClose={() => setIsLeaveDialogOpen(false)}
        onSuccess={handleLeaveSuccess}
      />
    </div>
  );
};
