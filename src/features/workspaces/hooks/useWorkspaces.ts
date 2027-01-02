// ua: хук для отримання даних - workspaces користувача (with caching, error handling)

import { useQuery } from '@tanstack/react-query';
import { workspaceService } from '@/services/workspace.service';

export const useWorkspaces = () => {
  // ua: запит для отримання всіх workspaces користувача
  return useQuery({
    queryKey: ['workspaces'],
    queryFn: () => workspaceService.getAllWorkspaces(),
    staleTime: 5 * 60 * 1000, // ua: дані вважаються свіжими протягом 5 хвилин
  });
};
