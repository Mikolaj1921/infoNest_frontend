// ua: hook для позначення окремого сповіщення як прочитаного

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { notificationService } from '@/services/notification.service';
import type { NotificationsResponse } from '@/types/notification';

interface NotificationCacheSnapshot {
  queryKey: QueryKey;
  data: NotificationsResponse | undefined;
}

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: notificationService.markAsRead,

    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({
        queryKey: ['notifications'],
      });

      const previousQueries = queryClient.getQueriesData<NotificationsResponse>(
        {
          queryKey: ['notifications'],
          predicate: (query) => query.queryKey[1] !== 'unread-count',
        },
      );

      const snapshots: NotificationCacheSnapshot[] = previousQueries.map(
        ([queryKey, data]) => ({
          queryKey,
          data,
        }),
      );

      let wasUnread = false;

      previousQueries.forEach(([queryKey, data]) => {
        if (!data) return;

        const notification = data.notifications.find(
          (item) => item.id === notificationId,
        );

        if (notification && !notification.isRead) {
          wasUnread = true;
        }

        queryClient.setQueryData<NotificationsResponse>(queryKey, {
          ...data,
          notifications: data.notifications.map((item) =>
            item.id === notificationId ? { ...item, isRead: true } : item,
          ),
        });
      });

      const previousUnreadCount = queryClient.getQueryData<{
        unreadCount: number;
      }>(['notifications', 'unread-count']);

      if (wasUnread && previousUnreadCount) {
        queryClient.setQueryData(['notifications', 'unread-count'], {
          unreadCount: Math.max(0, previousUnreadCount.unreadCount - 1),
        });
      }

      return {
        snapshots,
        previousUnreadCount,
      };
    },

    onError: (_error, _notificationId, context) => {
      context?.snapshots.forEach(({ queryKey, data }) => {
        queryClient.setQueryData(queryKey, data);
      });

      queryClient.setQueryData(
        ['notifications', 'unread-count'],
        context?.previousUnreadCount,
      );

      toast.error('Failed to mark notification as read');
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      });
    },
  });
};
