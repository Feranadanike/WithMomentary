import { supabase } from '../lib/supabase';
import { AppNotification } from '../types';

export class NotificationService {
  static async getNotifications(userId: string): Promise<AppNotification[]> {

    const { data, error } = await supabase
      .from('notifications')
      .select(`
        *,
        from_profile:from_user_id (
          id,
          name,
          avatar
        )
      `)
      .eq('to_user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data.map(notification => ({
      id: notification.id,
      type: notification.type,
      fromUserId: notification.from_user_id,
      toUserId: notification.to_user_id,
      memoryId: notification.memory_id,
      message: notification.message,
      timestamp: new Date(notification.created_at),
      read: notification.read,
      actionUrl: notification.action_url,
    }));
  }

  static async createNotification(notification: Omit<AppNotification, 'id' | 'timestamp'>): Promise<AppNotification> {

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        type: notification.type,
        from_user_id: notification.fromUserId,
        to_user_id: notification.toUserId,
        memory_id: notification.memoryId,
        message: notification.message,
        read: notification.read,
        action_url: notification.actionUrl,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      type: data.type,
      fromUserId: data.from_user_id,
      toUserId: data.to_user_id,
      memoryId: data.memory_id,
      message: data.message,
      timestamp: new Date(data.created_at),
      read: data.read,
      actionUrl: data.action_url,
    };
  }

  static async markAsRead(notificationId: string): Promise<void> {

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);

    if (error) throw error;
  }

  static async markAllAsRead(userId: string): Promise<void> {

    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('to_user_id', userId);

    if (error) throw error;
  }

  static async deleteNotification(notificationId: string): Promise<void> {

    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;
  }
}