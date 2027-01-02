'use client';

// ua: хук для отримання запрошень Workspace

import { useQuery } from '@tanstack/react-query';

import { invitationService } from '@/services/invitation.service';

// ua: хук для отримання запрошень Workspace
export const useWorkspaceInvitations = (workspaceId: string) => {
  return useQuery({
    // ua: окремий ключ кешу для запрошень Workspace
    queryKey: ['workspace-invitations', workspaceId],

    // ua: отримання списку запрошень
    queryFn: () => invitationService.getWorkspaceInvitations(workspaceId),

    // ua: запит виконується лише за наявності workspaceId
    enabled: Boolean(workspaceId),

    staleTime: 30 * 1000,
  });
};
