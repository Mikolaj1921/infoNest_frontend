'use client';

// commented with ai
// ua: Сторінка налаштувань Workspace з перевіркою ролей та керуванням доступними параметрами

import { useState, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faGear,
  faGlobe,
  faLock,
  faTrash,
  faUsers,
  faCalendar,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';

import { useWorkspaces } from '@/features/workspaces/hooks/useWorkspaces';
import { useWorkspaceMembers } from '@/features/members/hooks/useWorkspaceMembers';
import {
  useUpdateWorkspace,
  useDeleteWorkspace,
} from '@/features/workspaces/hooks/use-workspace-mutations';

import { useAuthUser } from '@/store/useAuthStore';

import {
  WorkspaceVisibility,
  type Workspace,
  type UpdateWorkspaceDTO,
} from '@/types/workspace';

// ua: Сторінка завантажує дані Workspace та визначає роль поточного користувача
export default function WorkspaceSettingsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const workspaceId = params.id;

  const { data: workspaces = [], isLoading: isWorkspacesLoading } =
    useWorkspaces();

  const { data: members = [], isLoading: isMembersLoading } =
    useWorkspaceMembers(workspaceId);

  const currentUser = useAuthUser();

  const workspace = workspaces.find((item) => item.id === workspaceId);

  const currentUserRole = workspace
    ? workspace.ownerId === currentUser?.id
      ? 'Owner'
      : members.find((member) => member.userId === currentUser?.id)?.role
    : undefined;

  const owner = members.find((member) => member.userId === workspace?.ownerId);

  if (isWorkspacesLoading || isMembersLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading workspace settings...</p>
      </main>
    );
  }

  if (!workspace) {
    return (
      <main className="mx-auto w-full max-w-7xl p-4 md:p-6">
        <section className="rounded-xl border border-[#252833] bg-[#090b10] p-6 text-white">
          <h1 className="text-xl font-semibold">Workspace not found</h1>
          <p className="mt-2 text-sm text-gray-500">
            This workspace does not exist or you do not have access to it.
          </p>
          <button
            type="button"
            onClick={() => router.push('/workspaces')}
            className="mt-5 rounded-md border border-[#252833] px-4 py-2 text-sm text-gray-300 transition hover:bg-accent/20"
          >
            Go to Workspaces
          </button>
        </section>
      </main>
    );
  }

  if (!currentUserRole) {
    return (
      <main className="mx-auto w-full max-w-7xl p-4 md:p-6">
        <section className="rounded-xl border border-[#252833] bg-[#090b10] p-6 text-white">
          <h1 className="text-xl font-semibold">Access denied</h1>
          <p className="mt-2 text-sm text-gray-500">
            You do not have permission to view these settings.
          </p>
        </section>
      </main>
    );
  }

  return (
    <WorkspaceSettingsContent
      key={workspace.id}
      workspace={workspace}
      currentUserRole={currentUserRole}
      ownerName={owner?.user?.name ?? 'Unknown'}
    />
  );
}

// ua: Форма налаштувань монтується після завантаження Workspace, тому початковий стан одразу містить актуальні дані
interface WorkspaceSettingsContentProps {
  workspace: Workspace;
  currentUserRole: string;
  ownerName: string;
}

function WorkspaceSettingsContent({
  workspace,
  currentUserRole,
  ownerName,
}: WorkspaceSettingsContentProps) {
  const router = useRouter();

  const [name, setName] = useState(workspace.name);
  const [visibility, setVisibility] = useState<WorkspaceVisibility>(
    workspace.visibility,
  );

  const updateWorkspace = useUpdateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();

  const canEdit = ['Owner', 'Admin'].includes(currentUserRole);
  const canDelete = currentUserRole === 'Owner';

  const hasChanges =
    name.trim() !== workspace.name || visibility !== workspace.visibility;

  // ua: Збереження змінених налаштувань Workspace
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedName = name.trim();

    if (!normalizedName || !hasChanges) {
      return;
    }

    const dto: UpdateWorkspaceDTO = {
      name: normalizedName,
      visibility,
    };

    await updateWorkspace.mutateAsync({
      workspaceId: workspace.id,
      dto,
    });
  };

  // ua: Видалення Workspace доступне виключно Owner
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${workspace.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      await deleteWorkspace.mutateAsync(workspace.id);
      router.push('/workspaces');
    } catch {
      // ua: Помилка обробляється глобальним обробником мутації
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 md:p-6">
      {/* ua: Заголовок сторінки та навігація назад */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => router.push(`/workspaces/${workspace.id}`)}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-white"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Back to Workspace
          </button>

          <h1 className="flex items-center gap-3 text-2xl font-semibold text-white">
            <FontAwesomeIcon icon={faGear} className="text-gray-400" />
            Workspace Settings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your workspace details and visibility.
          </p>
        </div>

        <span className="rounded-md border border-[#252833] bg-[#090b10] px-3 py-1.5 text-xs font-medium text-gray-400">
          {currentUserRole}
        </span>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* ua: Основна колонка з налаштуваннями */}
        <div className="flex min-w-0 flex-col gap-5">
          <section className="rounded-xl border border-[#252833] bg-[#090b10] p-5 text-white md:p-6">
            <div className="mb-6 border-b border-[#252833] pb-4">
              <h2 className="text-lg font-semibold">General</h2>
              <p className="mt-1 text-sm text-gray-500">
                Basic information about your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="workspace-name"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Workspace name
                </label>

                <input
                  id="workspace-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  disabled={!canEdit || updateWorkspace.isPending}
                  className="w-full rounded-md border border-[#252833] bg-[#11141c] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-gray-500 focus:ring-1 focus:ring-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Enter workspace name"
                  required
                />

                <p className="mt-1.5 text-xs text-gray-500">
                  Maximum 100 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="workspace-visibility"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Visibility
                </label>

                <select
                  id="workspace-visibility"
                  value={visibility}
                  onChange={(event) =>
                    setVisibility(event.target.value as WorkspaceVisibility)
                  }
                  disabled={!canEdit || updateWorkspace.isPending}
                  className="w-full rounded-md border border-[#252833] bg-[#11141c] px-3 py-2.5 text-sm text-white outline-none transition focus:border-gray-500 focus:ring-1 focus:ring-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value={WorkspaceVisibility.PRIVATE}>Private</option>
                  <option value={WorkspaceVisibility.PUBLIC}>Public</option>
                </select>

                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <FontAwesomeIcon
                    icon={
                      visibility === WorkspaceVisibility.PRIVATE
                        ? faLock
                        : faGlobe
                    }
                  />
                  {visibility === WorkspaceVisibility.PRIVATE
                    ? 'Only workspace members can access this workspace.'
                    : 'This workspace is publicly visible.'}
                </p>
              </div>

              {canEdit && (
                <div className="flex justify-end border-t border-[#252833] pt-5">
                  <button
                    type="submit"
                    disabled={
                      !hasChanges || !name.trim() || updateWorkspace.isPending
                    }
                    className="rounded-md border border-[#454b5a] bg-[#171b25] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#222735] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {updateWorkspace.isPending ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              )}

              {!canEdit && (
                <p className="border-t border-[#252833] pt-5 text-sm text-gray-500">
                  You have view-only access to workspace settings.
                </p>
              )}
            </form>
          </section>

          {/* ua: Небезпечні дії доступні тільки власнику Workspace */}
          {canDelete && (
            <section className="rounded-xl border border-red-900/50 bg-[#090b10] p-5 text-white md:p-6">
              <div className="border-b border-red-900/40 pb-4">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-red-500">
                  <FontAwesomeIcon icon={faTrash} />
                  Danger Zone
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Irreversible actions for this workspace.
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-white">
                    Delete this workspace
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    All associated workspace data may also be deleted. This
                    action cannot be undone.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteWorkspace.isPending}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-red-900/70 px-4 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faTrash} />
                  {deleteWorkspace.isPending
                    ? 'Deleting...'
                    : 'Delete workspace'}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* ua: Бічна колонка з інформацією про Workspace */}
        <aside className="flex flex-col gap-5">
          <section className="rounded-xl border border-[#252833] bg-[#090b10] p-5 text-white">
            <h2 className="mb-5 border-b border-[#252833] pb-4 text-lg font-semibold">
              Workspace information
            </h2>

            <div className="space-y-5">
              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-500">
                  <FontAwesomeIcon icon={faUsers} />
                  Owner
                </p>
                <p className="text-sm font-medium text-gray-200">{ownerName}</p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-500">
                  <FontAwesomeIcon icon={faShieldHalved} />
                  Your role
                </p>
                <p className="text-sm font-medium text-gray-200">
                  {currentUserRole}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-500">
                  <FontAwesomeIcon icon={faCalendar} />
                  Created
                </p>
                <p className="text-sm font-medium text-gray-200">
                  {new Date(workspace.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-gray-500">
                  <FontAwesomeIcon
                    icon={
                      workspace.visibility === WorkspaceVisibility.PRIVATE
                        ? faLock
                        : faGlobe
                    }
                  />
                  Visibility
                </p>
                <p className="text-sm font-medium text-gray-200">
                  {workspace.visibility === WorkspaceVisibility.PRIVATE
                    ? 'Private'
                    : 'Public'}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
