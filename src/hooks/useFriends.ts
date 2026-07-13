import { useState, useEffect, useCallback } from 'react';
import { Friend } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { FriendService } from '../services/friendService';
import { supabase } from '../lib/supabase';
export const useFriends = () => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLocalFriends = useCallback(() => {
    if (!user) return [];
    
    try {
      const allFriends = JSON.parse(localStorage.getItem('local_friends') || '{}');
      const userFriends = allFriends[user.id] || [];
      
      const friendsWithDetails = userFriends.map((friendId: string) => ({
        id: `local_friend_${friendId}`,
        userId: user.id,
        friendId: friendId,
        status: 'accepted' as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));
      
      return friendsWithDetails;
    } catch (error) {
      console.error('Error loading local friends:', error);
      return [];
    }
  }, [user]);

  const loadFriendRequests = useCallback(async () => {
    if (!user) return [];
    
    try {
      // Load from Supabase
      try {
        const { data, error } = await supabase
          .rpc('get_user_notifications', { user_id: user.id });
        
        if (!error && data) {
          console.log('🔔 useFriends: Loaded Supabase notifications:', data);
          const friendRequestNotifications = data.filter(
            (notif: any) => notif.type === 'friend_request' && !notif.read
          );
          console.log('🤝 useFriends: Found friend requests in Supabase:', friendRequestNotifications);
          return friendRequestNotifications;
        }
      } catch (supabaseError) {
        console.log('⚠️ useFriends: Supabase notifications failed, trying localStorage:', supabaseError);
      }
      
      // Fallback to localStorage
      const notifications = JSON.parse(
        localStorage.getItem(`notifications_${user.id}`) || '[]'
      );
      
      const friendRequestNotifications = notifications.filter(
        (notif: any) => notif.type === 'friend_request' && !notif.read
      );
      
      console.log('📱 useFriends: Found friend requests in localStorage:', friendRequestNotifications);
      return friendRequestNotifications;
    } catch (error) {
      console.error('Error loading friend requests:', error);
      return [];
    }
  }, [user]);

  const refreshFriends = useCallback(async () => {
    if (!user) {
      setFriends([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Always try to load from database first (since we're using Supabase)
      console.log('🤝 useFriends: Loading friends from database for user:', user.id);
      try {
        const dbFriends = await FriendService.getFriends(user.id);
        console.log('🤝 useFriends: Loaded database friends:', dbFriends);
        setFriends(dbFriends);
      } catch (dbError) {
        console.error('🤝 useFriends: Database failed, trying local storage:', dbError);
        
        // Fallback to local storage only if database fails
        const hasLocalFriends = localStorage.getItem('local_friends');
        if (hasLocalFriends) {
          const localFriends = loadLocalFriends();
          console.log('🤝 useFriends: Loaded local friends as fallback:', localFriends);
          setFriends(localFriends);
        }
      }
      
      // Also load friend requests
      const requests = await loadFriendRequests();
      setFriendRequests(requests);
    } catch (err) {
      console.error('Error loading friends:', err);
      setError('Failed to load friends');
      
      // Fallback to local friends if database fails
      const localFriends = loadLocalFriends();
      setFriends(localFriends);
      
      // Also load friend requests
      const requests = await loadFriendRequests();
      setFriendRequests(requests);
    } finally {
      setLoading(false);
    }
  }, [user, loadLocalFriends, loadFriendRequests]);

  // Load friends on mount and when user changes
  useEffect(() => {
    refreshFriends();
  }, [refreshFriends]);

  // Listen for friend updates and notification changes
  useEffect(() => {
    let refreshTimeout: NodeJS.Timeout;
    
    const handleFriendUpdate = () => {
      console.log('🤝 useFriends: Friend update event received, refreshing...');
      
      // Debounce multiple rapid events
      clearTimeout(refreshTimeout);
      refreshTimeout = setTimeout(() => {
        refreshFriends();
      }, 100);
    };

    const handleNotificationUpdate = async () => {
      // Refresh friend requests when notifications change
      if (user) {
        const requests = await loadFriendRequests();
        setFriendRequests(requests);
      }
    };

    window.addEventListener('friendUpdated', handleFriendUpdate);
    window.addEventListener('localNotificationAdded', handleNotificationUpdate);
    
    return () => {
      clearTimeout(refreshTimeout);
      window.removeEventListener('friendUpdated', handleFriendUpdate);
      window.removeEventListener('localNotificationAdded', handleNotificationUpdate);
    };
  }, [refreshFriends, user, loadFriendRequests]);

  const sendFriendRequest = async (targetUserId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const newFriend = await FriendService.sendFriendRequest(user.id, targetUserId);
      
      // Friend request sent successfully
      
      return newFriend;
    } catch (error) {
      console.error('Error sending friend request:', error);
      throw error;
    }
  };

  const removeFriend = async (friendId: string) => {
    if (!user) return;

    console.log('🗑️ useFriends: Removing friend:', friendId, 'for user:', user.id);
    
    try {
      await FriendService.removeFriend(user.id, friendId);
      console.log('🗑️ useFriends: Friend removed from database, event should be dispatched');
      
      // Don't manually update state here - let the event listener handle it
      // The FriendService.removeFriend will dispatch a 'friendUpdated' event
    } catch (error) {
      console.error('❌ useFriends: Error removing friend:', error);
      throw error;
    }
  };

  const acceptFriendRequest = async (requestId: string, fromUserId?: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      // Check if we're using local storage (no Supabase)
      const hasLocalFriends = localStorage.getItem('local_friends');
      
      if (hasLocalFriends && fromUserId) {
        // Handle local friend request acceptance
        const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
        if (!friends[user.id]) friends[user.id] = [];
        if (!friends[fromUserId]) friends[fromUserId] = [];

        // Add each other as friends
        if (!friends[user.id].includes(fromUserId)) {
          friends[user.id].push(fromUserId);
        }
        if (!friends[fromUserId].includes(user.id)) {
          friends[fromUserId].push(user.id);
        }

        localStorage.setItem('local_friends', JSON.stringify(friends));
        
        // Create success notification for both users
        console.log(`✅ Friend request accepted! ${user.id} and ${fromUserId} are now friends`);
        
        // Dispatch event to refresh friends list
        window.dispatchEvent(new CustomEvent('friendUpdated'));
      } else {
        // Handle database friend request
        await FriendService.acceptFriendRequest(requestId);
      }
      
      // Refresh friends
      await refreshFriends();
    } catch (error) {
      console.error('Error accepting friend request:', error);
      throw error;
    }
  };

  const rejectFriendRequest = async (requestId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      await FriendService.rejectFriendRequest(requestId);
      
      // Friend request rejected
    } catch (error) {
      console.error('Error rejecting friend request:', error);
      throw error;
    }
  };

  return {
    friends,
    friendRequests,
    loading,
    error,
    sendFriendRequest,
    removeFriend,
    acceptFriendRequest,
    rejectFriendRequest,
    refreshFriends
  };
};