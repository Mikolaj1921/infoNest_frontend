// commented with ai
// ua: Сервіс для отримання та оновлення сповіщень

import api from '@/lib/axios';
import type {
  GetNotificationsParams,
  InvitationNotificationTarget,
  MarkAllNotificationsReadResponse,
  NotificationsResponse,
  UnreadNotificationsCountResponse,
} from '@/types/notification';

export const notificationService = {
  // ua: Отримання списку сповіщень із пагінацією та фільтрацією
  async getNotifications(
    params: GetNotificationsParams = {},
  ): Promise<NotificationsResponse> {
    const response = await api.get('/notifications', {
      params,
    });

    return response.data.data;
  },

  // ua: Отримання кількості непрочитаних сповіщень
  async getUnreadCount(): Promise<UnreadNotificationsCountResponse> {
    const response = await api.get('/notifications/unread-count');

    return response.data.data;
  },

  // ua: Позначення одного сповіщення як прочитаного
  async markAsRead(notificationId: string): Promise<void> {
    await api.patch(`/notifications/${notificationId}/read`);
  },

  // ua: Позначення всіх сповіщень як прочитаних
  async markAllAsRead(): Promise<MarkAllNotificationsReadResponse> {
    const response = await api.patch('/notifications/read-all');

    return response.data.data;
  },

  // ua: Безпечне отримання посилання на запрошення за ID
  async getInvitationTarget(
    invitationId: string,
  ): Promise<InvitationNotificationTarget> {
    const response = await api.get(`/invitations/by-id/${invitationId}`);

    return response.data.data;
  },
};
