// ua: hook для отримання списку сповіщень

import { useQuery } from '@tanstack/react-query';

import { notificationService } from '@/services/notification.service';
import type { GetNotificationsParams } from '@/types/notification';

export const useNotifications = (params: GetNotificationsParams = {}) => {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: () => notificationService.getNotifications(params),
    staleTime: 30_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
};
