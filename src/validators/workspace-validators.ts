// ua: utils для валідації даних Workspace

import { WorkspaceVisibility } from '@/types/workspace';

import type {
  SingleWorkspaceResponse,
  Workspace,
  WorkspacePagination,
  WorkspacesResponse,
} from '@/types/workspace';

// ua: перевірка, чи значення є об'єктом
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// ua: перевірка основних полів Workspace
const isValidWorkspace = (value: unknown): value is Workspace => {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.ownerId === 'string' &&
    (value.visibility === WorkspaceVisibility.PUBLIC ||
      value.visibility === WorkspaceVisibility.PRIVATE) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
};

// ua: перевірка метаданих пагінації
const isValidWorkspacePagination = (
  value: unknown,
): value is WorkspacePagination => {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.page === 'number' &&
    typeof value.limit === 'number' &&
    typeof value.totalCount === 'number' &&
    typeof value.totalPages === 'number'
  );
};

// ua: перевірка, чи структура відповіді містить один Workspace
export const isValidSingleWorkspaceResponse = (
  data: unknown,
): data is SingleWorkspaceResponse => {
  if (!isObject(data) || data.success !== true || !isObject(data.data)) {
    return false;
  }

  return isValidWorkspace(data.data.workspace);
};

// ua: перевірка структури відповіді зі списком Workspace
export const isValidWorkspacesResponse = (
  data: unknown,
): data is WorkspacesResponse => {
  if (!isObject(data) || data.success !== true || !isObject(data.data)) {
    return false;
  }

  const { workspaces, pagination } = data.data;

  return (
    Array.isArray(workspaces) &&
    workspaces.every(isValidWorkspace) &&
    isValidWorkspacePagination(pagination)
  );
};
