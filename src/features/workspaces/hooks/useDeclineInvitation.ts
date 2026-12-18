// ua: хук для відхилення запрошення до Workspace

'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import { getApiErrorMessage } from '@/utils/api-error';

interface DeclineInvitationVariables {
  token: string;
}

export const useDeclineInvitation = () => {
  return useMutation({
    mutationFn: ({ token }: DeclineInvitationVariables) =>
      invitationService.declineInvitation(token),

    onSuccess: () => {
      toast.success('Invitation declined.');
    },

    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
