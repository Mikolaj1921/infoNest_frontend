'use client';

// ua: хук для додавання учасника Workspace
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { memberService } from '@/services/member.service';
import type { AddWorkspaceMemberPayload } from '@/types/member';
import { handleGlobalError } from '@/utils/error-handler';

interface AddMemberVariables {
  workspaceId: string;
  payload: AddWorkspaceMemberPayload;
}

export const useAddMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, payload }: AddMemberVariables) =>
      memberService.addMember(workspaceId, payload),

    // ua: успішне додавання учасника
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ['workspace-members', variables.workspaceId],
      });

      toast.success(`Invitation sent to ${variables.payload.email}!`);
    },

    // ua: централізована обробка помилок API
    onError: (error) => {
      handleGlobalError(error);
    },
  });
};
