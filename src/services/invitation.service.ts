import api from '@/lib/axios';

import type {
  AcceptWorkspaceInvitationResponse,
  CreateWorkspaceInvitationPayload,
  CreateWorkspaceInvitationResponse,
  WorkspaceInvitationResponse,
  WorkspaceInvitationsResponse,
} from '@/types/invitation';

export const invitationService = {
  // ua: створення запрошення до Workspace
  async createInvitation(
    workspaceId: string,
    payload: CreateWorkspaceInvitationPayload,
  ) {
    const { data } = await api.post<CreateWorkspaceInvitationResponse>(
      `/workspaces/${workspaceId}/invitations`,
      payload,
    );

    const invitation = data.data?.invitation;

    if (!data.success || !invitation || !invitation.invitationUrl) {
      throw new Error('Invalid invitation creation response.');
    }

    return {
      invitation,
      invitationUrl: invitation.invitationUrl,
      emailSent: invitation.emailSent,
    };
  },

  // ua: отримання списку запрошень Workspace
  async getWorkspaceInvitations(workspaceId: string) {
    const { data } = await api.get<WorkspaceInvitationsResponse>(
      `/workspaces/${workspaceId}/invitations`,
    );

    if (!data.success || !Array.isArray(data.data?.invitations)) {
      throw new Error('Invalid workspace invitations response.');
    }

    return data.data.invitations;
  },

  // ua: скасування запрошення
  async cancelInvitation(workspaceId: string, invitationId: string) {
    const { data } = await api.delete<WorkspaceInvitationResponse>(
      `/workspaces/${workspaceId}/invitations/${invitationId}`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation cancellation response.');
    }

    return data.data.invitation;
  },

  // ua: отримання запрошення за токеном
  async getInvitationByToken(token: string) {
    const { data } = await api.get<WorkspaceInvitationResponse>(
      `/invitations/${token}`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation response.');
    }

    return data.data.invitation;
  },

  // ua: прийняття запрошення
  async acceptInvitation(token: string) {
    const { data } = await api.post<AcceptWorkspaceInvitationResponse>(
      `/invitations/${token}/accept`,
    );

    if (!data.success || !data.data?.membership) {
      throw new Error('Invalid invitation acceptance response.');
    }

    return data.data.membership;
  },

  // ua: відхилення запрошення
  async declineInvitation(token: string) {
    const { data } = await api.post<WorkspaceInvitationResponse>(
      `/invitations/${token}/decline`,
    );

    if (!data.success || !data.data?.invitation) {
      throw new Error('Invalid invitation decline response.');
    }

    return data.data.invitation;
  },
};
