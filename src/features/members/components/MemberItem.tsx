'use client';

// ua: компонент для відображення окремого учасника Workspace (member)

import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';

import type { WorkspaceMember, WorkspaceMemberRole } from '@/types/member';

// ua: властивості компонента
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

// ua: кольори badges залежно від ролі учасника
const ROLE_BADGE_CLASSES: Record<WorkspaceMemberRole, string> = {
  Owner: 'text-purple-700 dark:text-purple-300',
  Admin: 'text-blue-700 dark:text-blue-300',
  Editor: 'text-green-700 dark:text-green-300',
  Viewer: 'text-gray-700 dark:text-gray-300',
  Guest: 'text-orange-700 dark:text-orange-300',
};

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

// ua: форматування дати приєднання до Workspace
const formatJoinedDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsedDate);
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
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  // ua: перевірка чи є учасник поточним користувачем
  const isCurrentUser = member.userId === currentUserId;

  // ua: перевірка прав поточного користувача на керування учасником
  const canManage = canManageMember(currentUserRole, member);

  // ua: доступні ролі з урахуванням прав Admin
  const availableRoles = AVAILABLE_ROLES.filter(
    (role) => !(currentUserRole === 'Admin' && role === 'Admin'),
  );

  // ua: перевірка можливості зміни ролі
  const canChangeRole =
    canManage &&
    !isCurrentUser &&
    (currentUserRole === 'Owner' || currentUserRole === 'Admin');

  // ua: перевірка можливості видалення учасника
  const canRemove =
    canManage &&
    !isCurrentUser &&
    (currentUserRole === 'Owner' || currentUserRole === 'Admin');

  // ua: закриття dropdown при кліку поза ним або натисканні Escape
  useEffect(() => {
    if (!isRoleMenuOpen) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (
        roleMenuRef.current &&
        !roleMenuRef.current.contains(event.target as Node)
      ) {
        setIsRoleMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsRoleMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isRoleMenuOpen]);

  // ua: зміна ролі учасника
  const handleRoleChange = (role: Exclude<WorkspaceMemberRole, 'Owner'>) => {
    if (
      !canChangeRole ||
      role === member.role ||
      !availableRoles.includes(role) ||
      (currentUserRole === 'Admin' && role === 'Admin')
    ) {
      return;
    }

    onUpdateRole(member.userId, role);
    setIsRoleMenuOpen(false);
  };

  // ua: відкриття меню зміни ролі
  const handleToggleRoleMenu = () => {
    if (!canChangeRole || isUpdatingRole || isRemoving) return;

    setIsRoleMenuOpen((prev) => !prev);
  };

  // ua: запит на видалення учасника
  const handleRemove = () => {
    if (!canRemove || isRemoving || isUpdatingRole) return;

    onRemove(member);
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

          {/* ua: дата приєднання учасника до Workspace */}
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Joined {formatJoinedDate(member.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* ua: меню зміни ролі доступне лише Owner/Admin з відповідними правами */}
        {canChangeRole ? (
          <div ref={roleMenuRef} className="relative w-36">
            <button
              type="button"
              onClick={handleToggleRoleMenu}
              disabled={isUpdatingRole || isRemoving}
              aria-label={`Role of ${member.user.name}`}
              aria-haspopup="listbox"
              aria-expanded={isRoleMenuOpen}
              className="flex w-full items-center justify-between gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            >
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${ROLE_BADGE_CLASSES[member.role]}`}
              >
                {member.role}
              </span>

              <FontAwesomeIcon
                icon={faChevronDown}
                className={`text-xs text-muted-foreground transition-transform duration-200 ${
                  isRoleMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isRoleMenuOpen && (
              <div
                role="listbox"
                aria-label={`Select role for ${member.user.name}`}
                className="absolute right-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-gray-300 bg-white p-1 text-gray-900 shadow-xl shadow-black/10 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                {availableRoles.map((role) => {
                  const isSelected = member.role === role;

                  return (
                    <button
                      key={role}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleRoleChange(role)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                        isSelected
                          ? 'bg-primary/10 font-medium text-primary'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                    >
                      <span>{role}</span>

                      {isSelected && (
                        <FontAwesomeIcon icon={faCheck} className="text-xs" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ua: для користувачів без прав керування показується лише роль */
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${ROLE_BADGE_CLASSES[member.role]}`}
          >
            {member.role}
          </span>
        )}

        {/* ua: кнопка видалення доступна лише для дозволених учасників */}
        {canRemove && (
          <button
            type="button"
            onClick={handleRemove}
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
