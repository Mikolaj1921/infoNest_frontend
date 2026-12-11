'use client';

// ua: компонент для відображення та управління учасниками Workspace
import { useMemo } from 'react';

import { useAuthUser } from '@/store/useAuthStore';
import type { WorkspaceMember } from '@/types/member';

import { useWorkspaceMembers } from '../hooks/useWorkspaceMembers';
import { useUpdateMemberRole } from '../hooks/useUpdateMemberRole';
import { useRemoveMember } from '../hooks/useRemoveMember';

import { MemberItem } from './MemberItem';

interface MembersListProps {
  workspaceId: string;
}

export const MembersList = ({ workspaceId }: MembersListProps) => {
  const currentUser = useAuthUser();

  // ua: отримання учасників Workspace
  const {
    data: members = [],
    isLoading,
    isError,
    refetch,
  } = useWorkspaceMembers(workspaceId);

  // ua: hooks для управління учасниками
  const updateMemberRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();

  // ua: визначення ролі поточного користувача
  const currentUserRole = useMemo(
    () => members.find((member) => member.userId === currentUser?.id)?.role,
    [members, currentUser?.id],
  );

  // ua: зміна ролі учасника
  const handleUpdateRole = (
    userId: string,
    role: 'Admin' | 'Editor' | 'Viewer' | 'Guest',
  ) => {
    updateMemberRole.mutate({
      workspaceId,
      userId,
      payload: { role },
    });
  };

  // ua: видалення учасника
  const handleRemove = (member: WorkspaceMember) => {
    removeMember.mutate({
      workspaceId,
      userId: member.userId,
    });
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

  // ua: перевірка авторизації та наявності поточного користувача у Workspace
  if (!currentUser || !currentUserRole) {
    return (
      <p className="py-4 text-sm text-gray-500 dark:text-gray-400">
        Unable to determine your workspace membership.
      </p>
    );
  }

  // ua: порожній список учасників
  if (members.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
        No workspace members found.
      </p>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Members
        </h2>

        <span className="text-sm text-gray-500 dark:text-gray-400">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {members.map((member) => (
          <MemberItem
            key={member.id}
            member={member}
            currentUserId={currentUser.id}
            currentUserRole={currentUserRole}
            onUpdateRole={handleUpdateRole}
            onRemove={handleRemove}
            isUpdatingRole={updateMemberRole.isPending}
            isRemoving={removeMember.isPending}
          />
        ))}
      </div>
    </div>
  );
};
