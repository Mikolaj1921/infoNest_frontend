// ua: хук для відхилення запрошення до Workspace

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import { getApiErrorMessage } from '@/utils/api-error';
import type { WorkspaceInvitation } from '@/types/invitation';

interface DeclineInvitationVariables {
  token: string;
}

export const useDeclineInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ token }: DeclineInvitationVariables) =>
      invitationService.declineInvitation(token),

    onSuccess: (_invitation, variables) => {
      // ua: оновлюємо лише статус, зберігаючи решту даних запрошення
      queryClient.setQueryData<WorkspaceInvitation>(
        ['invitation', variables.token],
        (currentInvitation) =>
          currentInvitation
            ? { ...currentInvitation, status: 'DECLINED' }
            : currentInvitation,
      );

      toast.success('Invitation declined.');
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
