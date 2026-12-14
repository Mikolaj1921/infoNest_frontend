'use client';

// ua: форма для додавання учасника Workspace
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';

import type { WorkspaceMemberRole } from '@/types/member';
import { memberEmailSchema } from '@/validators/member-validators';

import { useAddMember } from '../hooks/useAddMember';

interface AddMemberFormProps {
  workspaceId: string;
  currentUserRole: WorkspaceMemberRole;
}

type AssignableRole = Exclude<WorkspaceMemberRole, 'Owner'>;

const OWNER_ROLES: AssignableRole[] = ['Admin', 'Editor', 'Viewer', 'Guest'];
const ADMIN_ROLES: AssignableRole[] = ['Admin', 'Editor', 'Viewer', 'Guest'];

export const AddMemberForm = ({
  workspaceId,
  currentUserRole,
}: AddMemberFormProps) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [role, setRole] = useState<AssignableRole>('Editor');
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const roleDropdownRef = useRef<HTMLDivElement>(null);

  const addMember = useAddMember();

  const canAddMembers =
    currentUserRole === 'Owner' || currentUserRole === 'Admin';

  const availableRoles =
    currentUserRole === 'Owner' ? OWNER_ROLES : ADMIN_ROLES;

  // ua: закриття dropdown при кліку поза ним або натисканні Escape
  useEffect(() => {
    if (!isRoleDropdownOpen) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (
        roleDropdownRef.current &&
        !roleDropdownRef.current.contains(event.target as Node)
      ) {
        setIsRoleDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsRoleDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isRoleDropdownOpen]);

  // ua: додавання нового учасника
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = memberEmailSchema.safeParse(email);

    if (!validation.success) {
      setEmailError(
        validation.error.issues[0]?.message ?? 'Invalid email address.',
      );
      return;
    }

    setEmailError('');

    const normalizedEmail = validation.data.toLowerCase();

    addMember.mutate(
      {
        workspaceId,
        payload: {
          email: normalizedEmail,
          role,
        },
      },
      {
        onSuccess: () => {
          setEmail('');
          setEmailError('');
          setRole('Editor');
          setIsRoleDropdownOpen(false);
        },
      },
    );
  };

  // ua: повідомлення для користувачів без прав додавання учасників
  if (!canAddMembers) {
    return (
      <div className="mb-6 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Only administrators can invite new members.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-lg border border-gray-200 p-4 dark:border-gray-700"
    >
      <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100">
        Add workspace member
      </h3>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1">
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError('');
            }}
            placeholder="Enter email address"
            required
            disabled={addMember.isPending}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? 'member-email-error' : undefined}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />

          {emailError && (
            <p
              id="member-email-error"
              className="mt-1 text-xs text-red-600 dark:text-red-400"
            >
              {emailError}
            </p>
          )}
        </div>

        <div ref={roleDropdownRef} className="relative sm:w-40">
          <button
            type="button"
            onClick={() => setIsRoleDropdownOpen((prev) => !prev)}
            disabled={addMember.isPending}
            aria-haspopup="listbox"
            aria-expanded={isRoleDropdownOpen}
            className="flex w-full items-center justify-between gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            <span>{role}</span>

            <FontAwesomeIcon
              icon={faChevronDown}
              className={`text-xs text-muted-foreground transition-transform duration-200 ${
                isRoleDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isRoleDropdownOpen && (
            <div
              role="listbox"
              aria-label="Select member role"
              className="absolute right-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-gray-300 bg-white p-1 text-gray-900 shadow-xl shadow-black/10 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            >
              {availableRoles.map((availableRole) => {
                const isSelected = role === availableRole;

                return (
                  <button
                    key={availableRole}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setRole(availableRole);
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    <span>{availableRole}</span>

                    {isSelected && (
                      <FontAwesomeIcon icon={faCheck} className="text-xs" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!email.trim() || addMember.isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {addMember.isPending ? 'Sending...' : 'Send invitation'}
        </button>
      </div>
    </form>
  );
};
