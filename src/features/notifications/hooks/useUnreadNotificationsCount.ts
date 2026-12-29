// ua: hook для отримання кількості непрочитаних сповіщень

import { useQuery } from '@tanstack/react-query';

import { notificationService } from '@/services/notification.service';

export const useUnreadNotificationCount = () => {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationService.getUnreadCount,
    staleTime: 60_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: false,
  });
};
