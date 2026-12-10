'use client';

// ua: хук для отримання учасників Workspace (get users of worksp)
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { memberService } from '@/services/member.service';
import { handleGlobalError } from '@/utils/error-handler';

// ua: отримання учасників Workspace
export const useWorkspaceMembers = (workspaceId: string) => {
  const query = useQuery({
    queryKey: ['workspace-members', workspaceId],
    queryFn: () => memberService.getWorkspaceMembers(workspaceId),
    enabled: !!workspaceId,
    staleTime: 5 * 60 * 1000,
  });

  // ua: централізована обробка помилок
  useEffect(() => {
    if (query.isError) {
      handleGlobalError(query.error);
    }
  }, [query.isError, query.error]);

  return query;
};
