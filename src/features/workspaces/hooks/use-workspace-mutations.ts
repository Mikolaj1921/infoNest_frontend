// ua: Хуки для оновлення та видалення Workspace

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { workspaceService } from '@/services/workspace.service';
import type { UpdateWorkspaceDTO, Workspace } from '@/types/workspace';
import { handleGlobalError } from '@/utils/error-handler';

// ua: Хук для оновлення налаштувань Workspace
export const useUpdateWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      workspaceId,
      dto,
    }: {
      workspaceId: string;
      dto: UpdateWorkspaceDTO;
    }) => workspaceService.updateWorkspace(workspaceId, dto),

    onSuccess: (updatedWorkspace) => {
      // ua: Оновлюємо відповідний Workspace у кеші
      queryClient.setQueryData<Workspace[]>(['workspaces'], (oldWorkspaces) => {
        if (!oldWorkspaces) return oldWorkspaces;

        return oldWorkspaces.map((workspace) =>
          workspace.id === updatedWorkspace.id
            ? { ...workspace, ...updatedWorkspace }
            : workspace,
        );
      });

      // ua: Синхронізуємо список Workspace з сервером
      queryClient.invalidateQueries({
        queryKey: ['workspaces'],
      });

      toast.success('Workspace updated successfully!');
    },

    onError: (error) => handleGlobalError(error),
  });
};

// ua: Хук для видалення Workspace
export const useDeleteWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (workspaceId: string) =>
      workspaceService.deleteWorkspace(workspaceId),

    onSuccess: async (_, workspaceId) => {
      // ua: Видаляємо Workspace зі списку в кеші
      queryClient.setQueryData<Workspace[]>(['workspaces'], (oldWorkspaces) => {
        if (!oldWorkspaces) return oldWorkspaces;

        return oldWorkspaces.filter(
          (workspace) => workspace.id !== workspaceId,
        );
      });

      // ua: Очищаємо кеші, пов'язані з видаленим Workspace
      queryClient.removeQueries({
        queryKey: ['workspace-members', workspaceId],
      });

      queryClient.removeQueries({
        queryKey: ['workspace-structure', workspaceId],
      });

      queryClient.removeQueries({
        queryKey: ['workspace-invitations', workspaceId],
      });

      // ua: Оновлюємо список Workspace
      await queryClient.invalidateQueries({
        queryKey: ['workspaces'],
      });

      toast.success('Workspace deleted successfully!');
    },

    onError: (error) => handleGlobalError(error),
  });
};
