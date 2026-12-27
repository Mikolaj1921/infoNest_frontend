// ua: Сторінка повної історії сповіщень користувача

'use client';

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faCheckDouble,
  faChevronLeft,
  faChevronRight,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';

import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { useMarkNotificationAsRead } from '@/features/notifications/hooks/useMarkNotificationAsRead';
import { useMarkAllNotificationsAsRead } from '@/features/notifications/hooks/useMarkAllNotificationsAsRead';
import { NotificationItem } from '@/features/notifications/components/NotificationItem';
import type { AppNotification } from '@/types/notification';

type NotificationFilter = 'all' | 'unread';

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const [page, setPage] = useState(1);

  const query = useNotifications({
    page,
    limit: PAGE_SIZE,
    ...(filter === 'unread' ? { isRead: false } : {}),
  });

  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();

  const notifications = query.data?.notifications ?? [];
  const pagination = query.data?.pagination;

  const handleFilterChange = (nextFilter: NotificationFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handleSelect = async (notification: AppNotification) => {
    if (!notification.isRead) {
      try {
        await markAsRead.mutateAsync(notification.id);
      } catch {
        // ua: Навігація не блокується, якщо оновлення статусу не вдалося
      }
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate();
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <FontAwesomeIcon icon={faBell} />
            <span>Activity</span>
            <span>/</span>
            <span className="text-foreground">Notifications</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Stay up to date with your workspace activity and invitations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          disabled={
            markAllAsRead.isPending ||
            !notifications.some((item) => !item.isRead)
          }
          className="flex items-center justify-center gap-2 self-start rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
        >
          <FontAwesomeIcon icon={faCheckDouble} />
          Mark all as read
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#252833] bg-[#090b10]">
        <div className="flex items-center justify-between border-b border-[#252833] px-4 py-3 md:px-5">
          <div className="flex items-center gap-1 rounded-lg bg-[#11141c] p-1">
            <button
              type="button"
              onClick={() => handleFilterChange('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All
            </button>

            <button
              type="button"
              onClick={() => handleFilterChange('unread')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === 'unread'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Unread
            </button>
          </div>

          <span className="text-[11px] text-gray-500">
            {pagination ? `${pagination.totalCount} notifications` : ' '}
          </span>
        </div>

        {query.isLoading ? (
          <div className="space-y-1 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-3 border-b border-[#252833] px-2 py-4 last:border-0"
              >
                <div className="h-10 w-10 rounded-full bg-[#1b202b]" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-1/3 rounded bg-[#1b202b]" />
                  <div className="h-3 w-2/3 rounded bg-[#1b202b]" />
                  <div className="h-2 w-1/5 rounded bg-[#1b202b]" />
                </div>
              </div>
            ))}
          </div>
        ) : query.isError ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <FontAwesomeIcon
              icon={faBell}
              className="mb-4 h-8 w-8 text-gray-600"
            />
            <h2 className="text-sm font-semibold text-white">
              Couldn&apos;t load notifications
            </h2>
            <p className="mt-1 max-w-sm text-xs text-gray-500">
              Something went wrong while loading your notifications. Please try
              again.
            </p>
            <button
              type="button"
              onClick={() => query.refetch()}
              disabled={query.isRefetching}
              className="mt-4 flex items-center gap-2 rounded-lg border border-[#252833] px-3 py-2 text-xs text-gray-300 transition-colors hover:bg-[#151923] disabled:opacity-50"
            >
              <FontAwesomeIcon
                icon={faRotate}
                className={query.isRefetching ? 'animate-spin' : ''}
              />
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#151923]">
              <FontAwesomeIcon
                icon={faBell}
                className="h-6 w-6 text-gray-500"
              />
            </div>

            <h2 className="text-sm font-semibold text-white">
              {filter === 'unread'
                ? "You're all caught up!"
                : 'No notifications yet'}
            </h2>

            <p className="mt-1 max-w-sm text-xs text-gray-500">
              {filter === 'unread'
                ? 'You have no unread notifications.'
                : 'When something happens in your workspaces, it will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#252833]">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}

        {!query.isLoading &&
          !query.isError &&
          pagination &&
          pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#252833] px-4 py-3 md:px-5">
              <span className="text-[11px] text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1 || query.isFetching}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#252833] text-gray-400 transition-colors hover:bg-[#151923] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous page"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
                </button>

                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= pagination.totalPages || query.isFetching}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#252833] text-gray-400 transition-colors hover:bg-[#151923] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next page"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
