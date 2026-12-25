
import { supabase } from './supabase'

export type NotificationType =
  | 'follow'
  | 'club_invitation'
  | 'club_post'
  | 'club_comment'
  | 'achievement'
  | 'reading_reminder'
  | 'system'

export interface Notification {
  id: string
  user_id: string
  notification_type: NotificationType
  title: string
  message: string
  data: Record<string, unknown>
  read_at: string | null
  created_at: string
}

export async function getMyNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    throw new Error(`Failed to fetch notifications: ${error.message}`)
  }

  return (data ?? []) as Notification[]
}

export async function getUnreadNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .is('read_at', null)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    throw new Error(`Failed to fetch unread notifications: ${error.message}`)
  }

  return (data ?? []) as Notification[]
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .is('read_at', null)

  if (error) {
    throw new Error(`Failed to mark notification as read: ${error.message}`)
  }
}

export async function markAllNotificationsAsRead(): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .is('read_at', null)

  if (error) {
    throw new Error(`Failed to mark notifications as read: ${error.message}`)
  }
}
