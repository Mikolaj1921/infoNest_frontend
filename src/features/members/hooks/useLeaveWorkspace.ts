'use client';

// ua: хук для самостійного виходу з Workspace
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { memberService } from '@/services/member.service';
import { handleGlobalError } from '@/utils/error-handler';

export const useLeaveWorkspace = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (workspaceId: string) =>
      memberService.leaveWorkspace(workspaceId),

    onSuccess: (_, workspaceId) => {
      queryClient.removeQueries({
        queryKey: ['workspace-members', workspaceId],
      });

      queryClient.invalidateQueries({
        queryKey: ['workspaces'],
      });

      queryClient.invalidateQueries({
        queryKey: ['workspace-structure', workspaceId],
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
