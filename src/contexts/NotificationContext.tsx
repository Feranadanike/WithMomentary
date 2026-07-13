import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppNotification } from '../types';
import { useAuth } from './AuthContext';
import { NotificationService } from '../services/notificationService';
import { supabase } from '../lib/supabase';

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  clearNotification: (notificationId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Load notifications from database
  useEffect(() => {
    const loadNotifications = async () => {
      if (!user) {
        setNotifications([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔔 Loading notifications for user:', user.id);
        const data = await NotificationService.getNotifications(user.id);
        console.log('🔔 Notifications loaded:', data);
        console.log('🔔 Number of notifications:', data.length);
        console.log('🔔 Notification types:', data.map(n => n.type));
        setNotifications(data);
      } catch (err) {
        console.error('❌ Error loading notifications:', err);
        console.log('🔔 Falling back to local notifications');
        // Fallback to local notifications if database fails
        try {
          const localNotifications = JSON.parse(
            localStorage.getItem(`notifications_${user.id}`) || '[]'
          );
          // Convert timestamp strings back to Date objects
          const parsedNotifications = localNotifications.map((notif: any) => ({
            ...notif,
            timestamp: new Date(notif.timestamp)
          }));
          setNotifications(parsedNotifications);
        } catch (localErr) {
          console.error('❌ Error loading local notifications:', localErr);
          setNotifications([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, [user]);

  // Set up real-time subscription for notifications
  useEffect(() => {
    if (!user) return;

    const subscription = supabase
      .channel('notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `to_user_id=eq.${user.id}`
      }, (payload: any) => {
        console.log('🔔 Real-time notification received:', payload);
        const newNotification: AppNotification = {
          id: payload.new.id,
          type: payload.new.type,
          fromUserId: payload.new.from_user_id,
          toUserId: payload.new.to_user_id,
          memoryId: payload.new.memory_id,
          message: payload.new.message,
          timestamp: new Date(payload.new.created_at),
          read: payload.new.read,
          actionUrl: payload.new.action_url,
        };
        console.log('🔔 Processed notification:', newNotification);
        setNotifications(prev => [newNotification, ...prev]);
        
        // Show browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Momentary', {
            body: newNotification.message,
            icon: '/favicon.ico'
          });
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  // Listen for local notification events
  useEffect(() => {
    if (!user) return;

    const handleLocalNotification = (event: CustomEvent) => {
      const notification = event.detail;
      if (notification && notification.toUserId === user.id) {
        setNotifications(prev => [notification, ...prev]);
        
        // Show browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Momentary', {
            body: notification.message,
            icon: '/favicon.ico'
          });
        }
      }
    };

    window.addEventListener('localNotificationAdded', handleLocalNotification as EventListener);
    
    return () => {
      window.removeEventListener('localNotificationAdded', handleLocalNotification as EventListener);
    };
  }, [user]);

  const addNotification = async (notification: Omit<AppNotification, 'id' | 'timestamp'>) => {
    try {
      const newNotification = await NotificationService.createNotification(notification);
      // Only add to local state if the notification is for the current user
      if (notification.toUserId === user?.id) {
        setNotifications(prev => [newNotification, ...prev]);
      }
    } catch (err) {
      console.error('Error creating notification:', err);
      // Don't create local fallback notifications - they cause the wrong user to see them
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
      // Fallback to local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    
    try {
      await NotificationService.markAllAsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      // Fallback to local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }
  };

  const clearNotification = async (notificationId: string) => {
    try {
      await NotificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (err) {
      console.error('Error deleting notification:', err);
      // Fallback to local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const value = {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};