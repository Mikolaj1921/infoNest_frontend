// ua: типи для системних повідомлень

export type NotificationType =
  | 'INVITE'
  | 'MEMBER_ADDED'
  | 'MEMBER_ROLE_CHANGED'
  | 'MEMBER_REMOVED'
  | string;

export type NotificationTargetType = 'workspace' | 'invitation';

export interface NotificationMetadata {
  targetType?: NotificationTargetType;
  workspaceId?: string;
  invitationId?: string;
  invitationStatus?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  metadata: NotificationMetadata | null;
  createdAt: string;
}

export interface NotificationPagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
}

export interface NotificationsResponse {
  notifications: AppNotification[];
  pagination: NotificationPagination;
}

export interface GetNotificationsParams {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export interface UnreadNotificationsCountResponse {
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  updatedCount: number;
}

export interface InvitationNotificationTarget {
  status: string;
  invitationUrl: string | null;
}
