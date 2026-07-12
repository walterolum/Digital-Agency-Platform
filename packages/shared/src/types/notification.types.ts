export enum NotificationType {
  ORDER_CONFIRMED = 'order_confirmed',
  PAYMENT_RECEIVED = 'payment_received',
  SUBSCRIPTION_EXPIRING = 'subscription_expiring',
  GENERATOR_EXPORTED = 'generator_exported',
  NEW_MESSAGE = 'new_message',
  REFERRAL_BONUS = 'referral_bonus',
  ACCOUNT_UPDATE = 'account_update',
  SECURITY_ALERT = 'security_alert',
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  ADMIN_ALERT = 'admin_alert',
}

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
}

export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  channel: NotificationChannel;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface INotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
  preferences: Record<NotificationType, NotificationChannel[]>;
}
