'use client';

// ua: компонент для відображення окремого учасника Workspace (member)
import type { WorkspaceMember, WorkspaceMemberRole } from '@/types/member';

interface MemberItemProps {
  member: WorkspaceMember;
  currentUserId: string;
  currentUserRole: WorkspaceMemberRole;
  onUpdateRole: (
    userId: string,
    role: Exclude<WorkspaceMemberRole, 'Owner'>,
  ) => void;
  onRemove: (member: WorkspaceMember) => void;
  isUpdatingRole: boolean;
  isRemoving: boolean;
}

// ua: доступні ролі для призначення
const AVAILABLE_ROLES: Exclude<WorkspaceMemberRole, 'Owner'>[] = [
  'Admin',
  'Editor',
  'Viewer',
  'Guest',
];

// ua: перевірка можливості керування конкретним учасником
const canManageMember = (
  currentUserRole: WorkspaceMemberRole,
  member: WorkspaceMember,
): boolean => {
  if (member.role === 'Owner') return false;

  if (currentUserRole === 'Owner') return true;

  if (currentUserRole === 'Admin') {
    return ['Editor', 'Viewer', 'Guest'].includes(member.role);
  }

  return false;
};

// ua: компонент учасника
export const MemberItem = ({
  member,
  currentUserId,
  currentUserRole,
  onUpdateRole,
  onRemove,
  isUpdatingRole,
  isRemoving,
}: MemberItemProps) => {
  const isCurrentUser = member.userId === currentUserId;

  const canManage = canManageMember(currentUserRole, member);

  // ua: Admin не може підвищувати наявного учасника до Admin
  const availableRoles = AVAILABLE_ROLES.filter(
    (role) => !(currentUserRole === 'Admin' && role === 'Admin'),
  );

  const canChangeRole =
    canManage &&
    !isCurrentUser &&
    (currentUserRole === 'Owner' || currentUserRole === 'Admin');

  const canRemove =
    canManage &&
    !isCurrentUser &&
    (currentUserRole === 'Owner' || currentUserRole === 'Admin');

  const handleRoleChange = (role: WorkspaceMemberRole) => {
    if (
      role === 'Owner' ||
      role === member.role ||
      !availableRoles.includes(role)
    ) {
      return;
    }

    onUpdateRole(member.userId, role);
  };

  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-200 py-4 last:border-b-0 dark:border-gray-700">
      <div className="flex min-w-0 items-center gap-3">
        {/* ua: аватар-заглушка, оскільки User поки не має avatar */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          {member.user.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium text-gray-900 dark:text-gray-100">
              {member.user.name}
            </p>

            {isCurrentUser && (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                You
              </span>
            )}
          </div>

          <p className="truncate text-sm text-gray-500 dark:text-gray-400">
            {member.user.email}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {canChangeRole ? (
          <select
            value={member.role}
            onChange={(event) =>
              handleRoleChange(event.target.value as WorkspaceMemberRole)
            }
            disabled={isUpdatingRole || isRemoving}
            aria-label={`Role of ${member.user.name}`}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
          >
            {availableRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        ) : (
          <span className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            {member.role}
          </span>
        )}

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(member)}
            disabled={isRemoving || isUpdatingRole}
            aria-label={`Remove ${member.user.name}`}
            className="rounded-md px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-900/20"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
};
