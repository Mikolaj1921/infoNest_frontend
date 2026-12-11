'use client';

// ua: хук для зміни ролі учасника Workspace (change user role)
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { memberService } from '@/services/member.service';
import type { UpdateWorkspaceMemberRolePayload } from '@/types/member';
import { handleGlobalError } from '@/utils/error-handler';

interface UpdateMemberRoleVariables {
  workspaceId: string;
  userId: string;
  payload: UpdateWorkspaceMemberRolePayload;
}

export const useUpdateMemberRole = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ workspaceId, userId, payload }: UpdateMemberRoleVariables) =>
      memberService.updateMemberRole(workspaceId, userId, payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['workspace-members', variables.workspaceId],
      });

      toast.success('Member role updated successfully.');
    },
  });

  useEffect(() => {
    if (mutation.isError) {
      handleGlobalError(mutation.error);
    }
  }, [mutation.isError, mutation.error]);

  return mutation;
};
