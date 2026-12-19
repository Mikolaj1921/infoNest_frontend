'use client';

// ua: хук для отримання запрошень Workspace

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { invitationService } from '@/services/invitation.service';
import { handleGlobalError } from '@/utils/error-handler';

// ua: хук для отримання запрошень Workspace
export const useWorkspaceInvitations = (workspaceId: string) => {
  const query = useQuery({
    // ua: окремий ключ кешу для запрошень Workspace
    queryKey: ['workspace-invitations', workspaceId],

    // ua: отримання списку запрошень
    queryFn: () => invitationService.getWorkspaceInvitations(workspaceId),

    // ua: запит виконується лише за наявності workspaceId
    enabled: Boolean(workspaceId),

    staleTime: 30 * 1000,
  });

  // ua: централізована обробка помилок запиту
  useEffect(() => {
    if (query.error) {
      handleGlobalError(query.error);
    }
  }, [query.error]);

  return query;
};
