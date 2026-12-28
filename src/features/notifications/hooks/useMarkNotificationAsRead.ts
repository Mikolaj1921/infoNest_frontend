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

// ua: перевірка, чи належить кеш до фільтра непрочитаних сповіщень
const isUnreadQuery = (queryKey: QueryKey): boolean => {
  const params = queryKey[1];

  return (
    typeof params === 'object' &&
    params !== null &&
    'isRead' in params &&
    params.isRead === false
  );
};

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

        if (!notification) return;

        if (!notification.isRead) {
          wasUnread = true;
        }

        if (isUnreadQuery(queryKey)) {
          // ua: Видаляємо прочитане сповіщення з кешу Unread
          const notifications = data.notifications.filter(
            (item) => item.id !== notificationId,
          );

          const totalCount = Math.max(0, data.pagination.totalCount - 1);

          queryClient.setQueryData<NotificationsResponse>(queryKey, {
            ...data,
            notifications,
            pagination: {
              ...data.pagination,
              totalCount,
              totalPages: Math.ceil(totalCount / data.pagination.limit),
            },
          });

          return;
        }

        // ua: В інших списках лише оновлюємо статус прочитання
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
      // ua: Відновлюємо попередній кеш, якщо сервер повернув помилку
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
      // ua: Синхронізуємо кеш з актуальними даними сервера
      queryClient.invalidateQueries({
        queryKey: ['notifications'],
      });
    },
  });
};
