// ua: хук для відхилення запрошення до Workspace

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import { getApiErrorMessage } from '@/utils/api-error';

interface DeclineInvitationVariables {
  token: string;
}

export const useDeclineInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ token }: DeclineInvitationVariables) =>
      invitationService.declineInvitation(token),

    onSuccess: (invitation, variables) => {
      // ua: синхронізуємо кеш запрошення після його відхилення
      queryClient.setQueryData(['invitation', variables.token], invitation);

      toast.success('Invitation declined.');
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
