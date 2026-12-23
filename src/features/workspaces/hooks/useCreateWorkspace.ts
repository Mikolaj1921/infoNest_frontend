// ua: Хук для створення Workspace з автоматичним оновленням списку
// та глобальним обробником помилок

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { workspaceService } from '@/services/workspace.service';
import type { CreateWorkspaceDTO } from '@/types/workspace';
import { handleGlobalError } from '@/utils/error-handler';

interface UseCreateWorkspaceOptions {
  onSuccessCb?: () => void; // ua: колбек для закриття модалки та очищення полів форми
}

// ua: Хук створення Workspace
export const useCreateWorkspace = (options?: UseCreateWorkspaceOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateWorkspaceDTO) =>
      workspaceService.createWorkspace(dto),

    onSuccess: () => {
      // ua: Оновлення списку Workspace з сервера
      queryClient.invalidateQueries({
        queryKey: ['workspaces'],
      });

      toast.success('Workspace created successfully!');

      // ua: Закриття модалки
      options?.onSuccessCb?.();
    },

    onError: (error) => {
      // ua: Глобальний обробник помилок
      handleGlobalError(error);
    },
  });
};
