// ua: хук для прийняття запрошення до Workspace

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import { getApiErrorMessage } from '@/utils/api-error';

interface AcceptInvitationVariables {
  token: string;
  workspaceId: string;
}

export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: ({ token }: AcceptInvitationVariables) =>
      invitationService.acceptInvitation(token),

    onSuccess: async (membership) => {
      const workspaceId = membership.workspaceId;

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['workspaces'] }),
        queryClient.invalidateQueries({
          queryKey: ['workspace-members', workspaceId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['workspace-structure', workspaceId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['workspace-invitations', workspaceId],
        }),
      ]);

      toast.success('You have joined the workspace!');
      router.push(`/workspaces/${workspaceId}`);
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
