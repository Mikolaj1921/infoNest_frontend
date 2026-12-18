import api from '@/lib/axios';

import type {
  AcceptWorkspaceInvitationResponse,
  CreateWorkspaceInvitationPayload,
  CreateWorkspaceInvitationResponse,
  WorkspaceInvitationResponse,
  WorkspaceInvitationsResponse,
} from '@/types/invitation';

// ua: сервіс для керування запрошеннями до Workspace
export const invitationService = {
  // ua: створення нового запрошення
  async createInvitation(
    workspaceId: string,
    payload: CreateWorkspaceInvitationPayload,
  ): Promise<CreateWorkspaceInvitationResponse['data']> {
    const { data } = await api.post<CreateWorkspaceInvitationResponse>(
      `/workspaces/${workspaceId}/invitations`,
      payload,
    );

    if (!data.success || !data.data?.invitation || !data.data?.invitationUrl) {
      throw new Error('Invalid invitation creation response.');
    }

    return data.data;
  },

  // ua: отримання списку запрошень Workspace
  async getWorkspaceInvitations(
    workspaceId: string,
  ): Promise<WorkspaceInvitationsResponse['data']['invitations']> {
    const { data } = await api.get<WorkspaceInvitationsResponse>(
      `/workspaces/${workspaceId}/invitations`,
    );

    if (!data.success || !Array.isArray(data.data?.invitations)) {
      throw new Error('Invalid workspace invitations response.');
    }

    return data.data.invitations;
  },

  // ua: скасування запрошення
  async cancelInvitation(
    workspaceId: string,
    invitationId: string,
  ): Promise<WorkspaceInvitationResponse['data']['invitation']> {
    const { data } = await api.delete<WorkspaceInvitationResponse>(
      `/workspaces/${workspaceId}/invitations/${invitationId}`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation cancellation response.');
    }

    return data.data.invitation;
  },

  // ua: отримання публічної інформації про запрошення за токеном
  async getInvitationByToken(
    token: string,
  ): Promise<WorkspaceInvitationResponse['data']['invitation']> {
    const { data } = await api.get<WorkspaceInvitationResponse>(
      `/invitations/${token}`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation response.');
    }

    return data.data.invitation;
  },

  // ua: прийняття запрошення авторизованим користувачем
  async acceptInvitation(
    token: string,
  ): Promise<AcceptWorkspaceInvitationResponse['data']['membership']> {
    const { data } = await api.post<AcceptWorkspaceInvitationResponse>(
      `/invitations/${token}/accept`,
    );

    if (!data.success || !data.data?.membership) {
      throw new Error('Invalid invitation acceptance response.');
    }

    return data.data.membership;
  },

  // ua: відхилення запрошення авторизованим користувачем
  async declineInvitation(
    token: string,
  ): Promise<WorkspaceInvitationResponse['data']['invitation']> {
    const { data } = await api.post<WorkspaceInvitationResponse>(
      `/invitations/${token}/decline`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation decline response.');
    }

    return data.data.invitation;
  },
};
