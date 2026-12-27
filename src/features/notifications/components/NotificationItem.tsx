// ua: Компонент окремого сповіщення та навігації за його типом

'use client';

import { formatDistanceToNow } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBell,
  faEnvelope,
  faUserPlus,
  faUserMinus,
  faUserShield,
} from '@fortawesome/free-solid-svg-icons';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/notification';

interface NotificationItemProps {
  notification: AppNotification;
  onSelect: (notification: AppNotification) => Promise<void>;
  compact?: boolean;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'INVITE':
      return faEnvelope;
    case 'MEMBER_ADDED':
      return faUserPlus;
    case 'MEMBER_REMOVED':
      return faUserMinus;
    case 'MEMBER_ROLE_CHANGED':
      return faUserShield;
    default:
      return faBell;
  }
};

const getNotificationTime = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Recently';
  }

  return formatDistanceToNow(parsedDate, {
    addSuffix: true,
    locale: enUS,
  });
};

export const NotificationItem = ({
  notification,
  onSelect,
  compact = false,
}: NotificationItemProps) => {
  const router = useRouter();

  const handleClick = async () => {
    await onSelect(notification);

    const metadata = notification.metadata;

    if (!metadata) {
      return;
    }

    if (metadata.targetType === 'invitation' && metadata.invitationId) {
      try {
        const target = await notificationService.getInvitationTarget(
          metadata.invitationId,
        );

        if (target.status !== 'PENDING' || !target.invitationUrl) {
          toast.info(
            target.status === 'CANCELLED'
              ? 'This invitation has been cancelled'
              : target.status === 'EXPIRED'
                ? 'This invitation has expired'
                : 'This invitation is no longer available',
          );
          return;
        }

        router.push(target.invitationUrl);
      } catch {
        toast.error('Unable to open this invitation');
      }

      return;
    }

    if (metadata.targetType === 'workspace' && metadata.workspaceId) {
      router.push(`/workspaces/${metadata.workspaceId}`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group flex w-full items-start gap-3 text-left transition-colors hover:bg-accent/50 ${
        compact ? 'rounded-lg px-3 py-3' : 'px-5 py-4'
      } ${!notification.isRead ? 'bg-primary/[0.04]' : ''}`}
    >
      <div
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          notification.isRead
            ? 'bg-muted text-muted-foreground'
            : 'bg-primary/10 text-primary'
        }`}
      >
        <FontAwesomeIcon
          icon={getNotificationIcon(notification.type)}
          className="h-3.5 w-3.5"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-sm ${
              notification.isRead
                ? 'font-medium text-foreground'
                : 'font-semibold text-foreground'
            }`}
          >
            {notification.title}
          </p>

          {!notification.isRead && (
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
              aria-label="Unread"
            />
          )}
        </div>

        <p
          className={`mt-1 text-xs leading-relaxed text-muted-foreground ${
            compact ? 'line-clamp-2' : ''
          }`}
        >
          {notification.message}
        </p>

        <p className="mt-2 text-[10px] text-muted-foreground">
          {getNotificationTime(notification.createdAt)}
        </p>
      </div>
    </button>
  );
};
