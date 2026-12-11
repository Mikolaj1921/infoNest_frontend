'use client';

// ua: хук для видалення учасника з Workspace (remove user from existing workspace)
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { memberService } from '@/services/member.service';
import { handleGlobalError } from '@/utils/error-handler';

interface RemoveMemberVariables {
  workspaceId: string;
  userId: string;
}

export const useRemoveMember = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ workspaceId, userId }: RemoveMemberVariables) =>
      memberService.removeMember(workspaceId, userId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['workspace-members', variables.workspaceId],
      });

      queryClient.invalidateQueries({
        queryKey: ['workspaces'],
      });

      toast.success('Member removed successfully.');
    },
  });

  useEffect(() => {
    if (mutation.isError) {
      handleGlobalError(mutation.error);
    }
  }, [mutation.isError, mutation.error]);

  return mutation;
};
