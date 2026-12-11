'use client';

// ua: форма для додавання учасника Workspace
import { useState, type FormEvent } from 'react';

import type { WorkspaceMemberRole } from '@/types/member';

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
  const [role, setRole] = useState<AssignableRole>('Editor');

  const addMember = useAddMember();

  const canAddMembers =
    currentUserRole === 'Owner' || currentUserRole === 'Admin';

  if (!canAddMembers) return null;

  const availableRoles =
    currentUserRole === 'Owner' ? OWNER_ROLES : ADMIN_ROLES;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) return;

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
          setRole('Editor');
        },
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-lg border border-gray-200 p-4 dark:border-gray-700"
    >
      <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-gray-100">
        Add workspace member
      </h3>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter email address"
          required
          disabled={addMember.isPending}
          className="min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        />

        <select
          value={role}
          onChange={(event) => setRole(event.target.value as AssignableRole)}
          disabled={addMember.isPending}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
        >
          {availableRoles.map((availableRole) => (
            <option key={availableRole} value={availableRole}>
              {availableRole}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={!email.trim() || addMember.isPending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {addMember.isPending ? 'Adding...' : 'Add member'}
        </button>
      </div>
    </form>
  );
};
