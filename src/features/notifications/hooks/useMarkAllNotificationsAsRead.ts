// ua: hook для позначення всіх сповіщень як прочитаних

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { notificationService } from '@/services/notification.service';

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markAllAsRead,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ['notifications'],
      });

      const previousQueries = queryClient.getQueriesData({
        queryKey: ['notifications'],
      });

      queryClient.setQueriesData({ queryKey: ['notifications'] }, (current) => {
        if (
          !current ||
          typeof current !== 'object' ||
          !('notifications' in current)
        ) {
          return current;
        }

        const data = current as {
          notifications: Array<{ isRead: boolean }>;
          pagination: unknown;
        };

        return {
          ...data,
          notifications: data.notifications.map((item) => ({
            ...item,
            isRead: true,
          })),
        };
      });

      const previousUnreadCount = queryClient.getQueryData<{
        unreadCount: number;
      }>(['notifications', 'unread-count']);

      queryClient.setQueryData(['notifications', 'unread-count'], {
        unreadCount: 0,
      });

      return {
        previousQueries,
        previousUnreadCount,
      };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      queryClient.setQueryData(
        ['notifications', 'unread-count'],
        context?.previousUnreadCount,
      );

      toast.error('Failed to mark all notifications as read');
    },

    onSuccess: () => {
      toast.success('All notifications marked as read');
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      });
    },
  });
};
