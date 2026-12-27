// ua: Компактне меню останніх сповіщень у Header

'use client';

import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faCheckDouble,
  faArrowRight,
  faRotate,
} from '@fortawesome/free-solid-svg-icons';

import { useNotifications } from '../hooks/useNotifications';
import { useMarkNotificationAsRead } from '../hooks/useMarkNotificationAsRead';
import { useMarkAllNotificationsAsRead } from '../hooks/useMarkAllNotificationsAsRead';
import { NotificationItem } from './NotificationItem';
import type { AppNotification } from '@/types/notification';

interface NotificationPopoverProps {
  onClose: () => void;
}

export const NotificationPopover = ({ onClose }: NotificationPopoverProps) => {
  const router = useRouter();

  const { data, isLoading, isError, refetch, isRefetching } = useNotifications({
    page: 1,
    limit: 5,
  });

  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();

  const notifications = data?.notifications ?? [];
  const hasUnread = notifications.some((notification) => !notification.isRead);

  const handleSelect = async (notification: AppNotification) => {
    if (!notification.isRead) {
      try {
        await markAsRead.mutateAsync(notification.id);
      } catch {}
    }

    onClose();
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate();
  };

  const handleViewAll = () => {
    onClose();
    router.push('/notifications');
  };

  return (
    <div className="absolute right-0 top-full z-50 mt-3 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/50 animate-in fade-in slide-in-from-top-2 duration-150">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Notifications
          </h3>
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Your latest updates
          </p>
        </div>

        {hasUnread && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={markAllAsRead.isPending}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faCheckDouble} />
            Mark all as read
          </button>
        )}
      </div>

      <div className="max-h-[390px] overflow-y-auto p-2">
        {isLoading ? (
          <div className="space-y-3 p-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex animate-pulse gap-3">
                <div className="h-9 w-9 rounded-full bg-muted" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-2/3 rounded bg-muted" />
                  <div className="h-3 w-full rounded bg-muted" />
                  <div className="h-2 w-1/4 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center px-5 py-9 text-center">
            <FontAwesomeIcon
              icon={faBell}
              className="mb-3 h-6 w-6 text-muted-foreground"
            />
            <p className="text-xs font-medium text-foreground">
              Couldn&apos;t load notifications
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="mt-3 flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-accent disabled:opacity-50"
            >
              <FontAwesomeIcon
                icon={faRotate}
                className={isRefetching ? 'animate-spin' : ''}
              />
              Retry
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <FontAwesomeIcon
                icon={faBell}
                className="h-5 w-5 text-muted-foreground"
              />
            </div>
            <p className="text-sm font-medium text-foreground">
              You&apos;re all caught up!
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              New notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onSelect={handleSelect}
                compact
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleViewAll}
        className="flex w-full items-center justify-center gap-2 border-t border-border px-4 py-3 text-xs font-semibold text-primary transition-colors hover:bg-accent/50"
      >
        View all notifications
        <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
      </button>
    </div>
  );
};
