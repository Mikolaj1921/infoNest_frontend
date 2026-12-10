// member service

import api from '@/lib/axios';

// ua: типи учасників
import {
  WorkspaceMember,
  WorkspaceMembersResponse,
  AddWorkspaceMemberPayload,
  UpdateWorkspaceMemberRolePayload,
} from '@/types/member';

// ua: сервіс для управління учасниками Workspace
export const memberService = {
  // ua: отримання списку учасників Workspace
  getWorkspaceMembers: async (
    workspaceId: string,
  ): Promise<WorkspaceMember[]> => {
    const { data } = await api.get<WorkspaceMembersResponse>(
      `/workspaces/${workspaceId}/members`,
    );

    // ua: перевірка структури відповіді сервера
    if (
      data &&
      typeof data === 'object' &&
      data.data &&
      Array.isArray(data.data.members)
    ) {
      return data.data.members;
    }

    throw new Error(
      'Invalid response structure from server during members retrieval',
    );
  },

  // ua: додавання нового учасника до Workspace
  addMember: async (
    workspaceId: string,
    dto: AddWorkspaceMemberPayload,
  ): Promise<void> => {
    await api.post(`/workspaces/${workspaceId}/members`, dto);
  },

  // ua: зміна ролі учасника
  updateMemberRole: async (
    workspaceId: string,
    userId: string,
    dto: UpdateWorkspaceMemberRolePayload,
  ): Promise<void> => {
    await api.patch(`/workspaces/${workspaceId}/members/${userId}`, dto);
  },

  // ua: видалення учасника з Workspace
  removeMember: async (workspaceId: string, userId: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
  },

  // ua: самостійний вихід поточного користувача з Workspace
  leaveWorkspace: async (workspaceId: string): Promise<void> => {
    await api.delete(`/workspaces/${workspaceId}/members/leave`);
  },
};
