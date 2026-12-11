'use client';

// main member page for managing workspace members
// ua: сторінка управління учасниками Workspace
import { useParams } from 'next/navigation';

import { useWorkspaces } from '@/features/workspaces/hooks/useWorkspaces';
import { MembersList } from '@/features/members/componnents/MembersList';

export default function MembersPage() {
  const params = useParams<{ id: string }>();
  const workspaceId = params.id;

  // ua: отримання Workspace для відображення його назви
  const { data: workspaces = [], isLoading, isError } = useWorkspaces();

  // ua: пошук поточного Workspace
  const workspace = workspaces.find((item) => item.id === workspaceId);

  // ua: стан завантаження Workspace
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="h-7 w-48 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="mt-4 h-4 w-72 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    );
  }

  // ua: обробка помилки отримання Workspace
  if (isError) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600 dark:text-red-400">
          Failed to load workspace information.
        </p>
      </div>
    );
  }

  // ua: перевірка існування Workspace
  if (!workspace) {
    return (
      <div className="p-6">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Workspace not found or you do not have access to it.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Members of workspace{' '}
          <span className="text-blue-600 dark:text-blue-400">
            {workspace.name}
          </span>
        </h1>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          View workspace members and manage their roles and access.
        </p>
      </div>

      <MembersList workspaceId={workspaceId} workspaceName={workspace.name} />
    </div>
  );
}
