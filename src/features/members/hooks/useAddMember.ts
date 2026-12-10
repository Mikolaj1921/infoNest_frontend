'use client';

// ua: хук для додавання учасника Workspace (add user to existing workspace)
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { memberService } from '@/services/member.service';
import type { AddWorkspaceMemberPayload } from '@/types/member';
import { handleGlobalError } from '@/utils/error-handler';

interface AddMemberVariables {
  workspaceId: string;
  payload: AddWorkspaceMemberPayload;
}

export const useAddMember = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ workspaceId, payload }: AddMemberVariables) =>
      memberService.addMember(workspaceId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['workspace-members', variables.workspaceId],
      });
    },
  });

  useEffect(() => {
    if (mutation.isError) {
      handleGlobalError(mutation.error);
    }
  }, [mutation.isError, mutation.error]);

  return mutation;
};
