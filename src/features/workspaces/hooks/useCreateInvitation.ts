'use client';

// ua: хук для створення запрошення до Workspace

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { invitationService } from '@/services/invitation.service';
import type { CreateWorkspaceInvitationPayload } from '@/types/invitation';
import { getApiErrorMessage } from '@/utils/api-error';

// ua: параметри створення запрошення
interface CreateInvitationVariables {
  workspaceId: string;
  payload: CreateWorkspaceInvitationPayload;
}

// ua: хук для створення запрошення до Workspace
export const useCreateInvitation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // ua: створення запрошення через API
    mutationFn: ({ workspaceId, payload }: CreateInvitationVariables) =>
      invitationService.createInvitation(workspaceId, payload),

    // ua: оновлення кешу після створення запрошення
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ['workspace-invitations', variables.workspaceId],
      });

      toast.success('Invitation created successfully!');
    },

    // ua: обробка помилки створення запрошення
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
};
