'use client';

// ua: хук для скасування запрошення до Workspace

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import { getApiErrorMessage } from '@/utils/api-error';

// ua: параметри скасування запрошення
interface CancelInvitationVariables {
  workspaceId: string;
  invitationId: string;
}

// ua: хук для скасування запрошення до Workspace
export const useCancelInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // ua: скасування запрошення через API
    mutationFn: ({ workspaceId, invitationId }: CancelInvitationVariables) =>
      invitationService.cancelInvitation(workspaceId, invitationId),

    // ua: оновлення кешу після скасування
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ['workspace-invitations', variables.workspaceId],
      });

      toast.success('Invitation cancelled successfully!');
    },

    // ua: обробка помилки скасування
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
