import React, { useState, useEffect } from 'react';
import { Bell, Heart, MessageCircle, UserPlus, Check, X, Clock } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';
import { formatDate } from '../utils/dateUtils';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { supabase } from '../lib/supabase';
import { FriendService } from '../services/friendService';

const NotificationDropdown: React.FC = () => {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotification } = useNotifications();
  const { acceptFriendRequest, rejectFriendRequest } = useFriends();
  const [isOpen, setIsOpen] = useState(false);
  const [userProfiles, setUserProfiles] = useState<{[key: string]: any}>({});

  // Request notification permission on first interaction
  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  React.useEffect(() => {
    if (user && isOpen) {
      requestNotificationPermission();
    }
  }, [user, isOpen]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-blush-pink" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-steel-blue" />;
      case 'memory_shared':
        return <MessageCircle className="w-4 h-4 text-purple-500" />;
      case 'friend_request':
      case 'friend_accepted':
        return <UserPlus className="w-4 h-4 text-sage-green" />;
      default:
        return <Bell className="w-4 h-4 text-dusty-slate" />;
    }
  };

  // Load user profiles for notifications
  useEffect(() => {
    const loadUserProfiles = async () => {
      const userIds = [...new Set(notifications.map(n => n.fromUserId))];
      const profiles: {[key: string]: any} = {};
      
      for (const userId of userIds) {
        if (!userProfiles[userId]) {
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('id, name, username, avatar')
              .eq('id', userId)
              .single();
            
            profiles[userId] = profile || {
              id: userId,
              name: `User ${userId.slice(0, 8)}`,
              username: `user_${userId.slice(0, 8)}`,
              avatar: null
            };
          } catch (error) {
            console.error('Error fetching user profile:', error);
            profiles[userId] = {
              id: userId,
              name: `User ${userId.slice(0, 8)}`,
              username: `user_${userId.slice(0, 8)}`,
              avatar: null
            };
          }
        }
      }
      
      if (Object.keys(profiles).length > 0) {
        setUserProfiles(prev => ({ ...prev, ...profiles }));
      }
    };

    if (notifications.length > 0) {
      loadUserProfiles();
    }
  }, [notifications, userProfiles]);

  const getUserById = (userId: string) => {
    return userProfiles[userId] || {
      id: userId,
      name: `User ${userId.slice(0, 8)}`,
      username: `user_${userId.slice(0, 8)}`,
      avatar: null
    };
  };

  const handleAcceptFriendRequest = async (notification: any) => {
    try {
      // Extract friend request ID from action_url (format: "friend_request:uuid")
      let friendRequestId = notification.actionUrl?.split(':')[1];
      
      // If no friend request ID in actionUrl, try to find the friend record manually
      if (!friendRequestId) {
        console.log('⚠️ Old notification format detected, looking up friend request...');
        try {
          const { data: friendRecord } = await window.supabase
            .from('friends')
            .select('id')
            .eq('user_id', notification.fromUserId)
            .eq('friend_id', notification.toUserId)
            .eq('status', 'pending')
            .single();
          
          if (friendRecord) {
            friendRequestId = friendRecord.id;
            console.log('✅ Found friend request ID:', friendRequestId);
          }
        } catch (lookupError) {
          console.error('❌ Could not find friend request:', lookupError);
        }
      }
      
      if (!friendRequestId) {
        console.error('❌ No friend request ID found - clearing old notification');
        clearNotification(notification.id);
        return;
      }
      
      await acceptFriendRequest(friendRequestId, notification.fromUserId);
      clearNotification(notification.id);
      
      // Trigger friends list refresh
      window.dispatchEvent(new CustomEvent('friendUpdated'));
      
      // Create a success notification
      console.log('✅ Friend request accepted!');
    } catch (error) {
      console.error('❌ Error accepting friend request:', error);
    }
  };

  const handleDeclineFriendRequest = async (notification: any) => {
    try {
      // Extract friend request ID from action_url (format: "friend_request:uuid")
      let friendRequestId = notification.actionUrl?.split(':')[1];
      
      // If no friend request ID in actionUrl, try to find the friend record manually
      if (!friendRequestId) {
        console.log('⚠️ Old notification format detected, looking up friend request...');
        try {
          const { data: friendRecord } = await window.supabase
            .from('friends')
            .select('id')
            .eq('user_id', notification.fromUserId)
            .eq('friend_id', notification.toUserId)
            .eq('status', 'pending')
            .single();
          
          if (friendRecord) {
            friendRequestId = friendRecord.id;
            console.log('✅ Found friend request ID:', friendRequestId);
          }
        } catch (lookupError) {
          console.error('❌ Could not find friend request:', lookupError);
        }
      }
      
      if (!friendRequestId) {
        console.error('❌ No friend request ID found - clearing old notification');
        clearNotification(notification.id);
        return;
      }
      
      await rejectFriendRequest(friendRequestId);
      clearNotification(notification.id);
      
      console.log('✅ Friend request declined');
    } catch (error) {
      console.error('❌ Error declining friend request:', error);
    }
  };

  const handleNotificationClick = (notification: any) => {
    // Mark as read
    if (!notification.read) {
      markAsRead(notification.id);
    }
    
    // Close dropdown
    setIsOpen(false);
    
    // Handle navigation based on notification type
    if (notification.actionUrl) {
      const actionType = notification.actionUrl.split(':')[0];
      const actionId = notification.actionUrl.split(':')[1];
      
      switch (actionType) {
        case 'memory':
          // Navigate to specific memory
          scrollToMemory(actionId);
          break;
        case 'friend_request':
          // Friend request - already handled inline
          break;
        case 'profile':
          // Navigate to user profile (if profile pages exist)
          break;
        default:
          console.log('Unknown notification action:', notification.actionUrl);
      }
    } else {
      // Fallback: try to extract memory ID from notification data
      if (notification.memoryId) {
        scrollToMemory(notification.memoryId);
      }
    }
  };

  const scrollToMemory = (memoryId: string) => {
    // First, try to find the memory element on the page
    const memoryElement = document.getElementById(`memory-${memoryId}`);
    
    if (memoryElement) {
      // Memory is already visible, scroll to it smoothly
      memoryElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Add a highlight effect
      memoryElement.classList.add('ring-2', 'ring-steel-blue', 'ring-offset-2');
      setTimeout(() => {
        memoryElement.classList.remove('ring-2', 'ring-steel-blue', 'ring-offset-2');
      }, 2000);
    } else {
      // Memory not visible, might need to load it or refresh feed
      console.log('Memory not currently visible, ID:', memoryId);
      
      // Store the memory ID to scroll to after feed loads
      sessionStorage.setItem('scrollToMemory', memoryId);
      
      // Optionally refresh the page or trigger a feed reload
      window.location.reload();
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-pearl-grey rounded-full transition-colors relative"
      >
        <Bell className="w-5 h-5 text-cool-charcoal" />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-blush-pink rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </div>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-pearl-grey rounded-xl shadow-lg z-20 max-h-96 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-pearl-grey">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-cool-charcoal">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-steel-blue hover:text-dusty-slate font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-8 h-8 text-dusty-slate/50 mx-auto mb-2" />
                  <p className="text-dusty-slate">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const fromUser = getUserById(notification.fromUserId);
                  return (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 border-b border-pearl-grey last:border-b-0 cursor-pointer hover:bg-pearl-grey/50 transition-colors ${
                        !notification.read ? 'bg-steel-blue/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* User Avatar */}
                        <div className="w-10 h-10 bg-gradient-to-br from-dusty-slate to-steel-blue rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                          {fromUser?.avatar || fromUser?.name?.charAt(0) || '?'}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2 mb-1">
                              {getNotificationIcon(notification.type)}
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blush-pink rounded-full" />
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-dusty-slate" />
                              <span className="text-xs text-dusty-slate">
                                {formatDate(notification.timestamp)}
                              </span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-cool-charcoal leading-relaxed">
                            {notification.message}
                          </p>

                          {/* Action buttons for friend requests */}
                          {notification.type === 'friend_request' && !notification.read && (
                            <div className="flex items-center gap-2 mt-3">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAcceptFriendRequest(notification);
                                }}
                                className="px-3 py-1 bg-sage-green text-white text-xs rounded-full hover:bg-sage-green/80 transition-colors"
                              >
                                Accept
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeclineFriendRequest(notification);
                                }}
                                className="px-3 py-1 bg-dusty-slate/20 text-dusty-slate text-xs rounded-full hover:bg-dusty-slate/30 transition-colors"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Clear button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            clearNotification(notification.id);
                          }}
                          className="p-1 hover:bg-dusty-slate/20 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3 text-dusty-slate" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-pearl-grey text-center">
                <button className="text-sm text-steel-blue hover:text-dusty-slate font-medium">
                  View all notifications
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationDropdown;