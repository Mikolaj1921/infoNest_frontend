// ua: Імпорти Axios API та типів для роботи з Workspace
import api from '@/lib/axios';
import type {
  Workspace,
  WorkspacesResponse,
  SingleWorkspaceResponse,
  CreateWorkspaceDTO,
  UpdateWorkspaceDTO,
} from '@/types/workspace';

// ua: Валідатори для runtime перевірки структури відповіді сервера
import {
  isValidSingleWorkspaceResponse,
  isValidWorkspacesResponse,
} from '@/validators/workspace-validators';

// ua: Сервіс для роботи з воркспейсами
export const workspaceService = {
  // -------------
  // ua: Отримання списку воркспейсів для поточного користувача
  getAllWorkspaces: async (): Promise<Workspace[]> => {
    // ua: Запит до /workspaces
    const { data } = await api.get<WorkspacesResponse>('/workspaces');

    // ua: Runtime перевірка структури відповіді
    if (isValidWorkspacesResponse(data)) {
      return data.data.workspaces;
    }

    // ua: Помилка, якщо структура відповіді не відповідає очікуваній
    throw new Error(
      'Invalid response structure from server during workspace retrieval',
    );
  },

  // -------------
  // ua: Створення нового воркспейсу
  createWorkspace: async (dto: CreateWorkspaceDTO): Promise<Workspace> => {
    // ua: Запит до /workspaces з даними для створення
    const { data } = await api.post<SingleWorkspaceResponse>(
      '/workspaces',
      dto,
    );

    // ua: Валідація відповіді бекенду
    if (isValidSingleWorkspaceResponse(data)) {
      return data.data.workspace;
    }

    // ua: Помилка, якщо бекенд повернув неочікувану структуру
    throw new Error(
      'Invalid response structure from server during workspace creation',
    );
  },

  // -------------
  // ua: Оновлення воркспейсу
  updateWorkspace: async (
    id: string,
    dto: UpdateWorkspaceDTO,
  ): Promise<Workspace> => {
    const { data } = await api.patch<SingleWorkspaceResponse>(
      `/workspaces/${id}`,
      dto,
    );

    // ua: Валідація відповіді бекенду
    if (isValidSingleWorkspaceResponse(data)) {
      return data.data.workspace;
    }

    throw new Error(
      'Invalid response structure from server during workspace update',
    );
  },

  // -------------
  // ua: Видалення воркспейсу
  deleteWorkspace: async (id: string): Promise<void> => {
    await api.delete(`/workspaces/${id}`);
  },
};
