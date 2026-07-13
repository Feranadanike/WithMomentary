import { supabase } from '../lib/supabase';
import { Friend } from '../types';
import { NotificationService } from './notificationService';

export class FriendService {
  static async getFriends(userId: string): Promise<Friend[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('friends')
      .select(`
        *,
        friend_profile:friend_id (
          id,
          name,
          username,
          avatar
        ),
        user_profile:user_id (
          id,
          name,
          username,
          avatar
        )
      `)
      .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      .eq('status', 'accepted');

    if (error) throw error;

    return data.map(friendship => {
      // Determine which profile is the friend (not the current user)
      const isCurrentUserTheUser = friendship.user_id === userId;
      const friendProfile = isCurrentUserTheUser ? friendship.friend_profile : friendship.user_profile;
      const actualFriendId = isCurrentUserTheUser ? friendship.friend_id : friendship.user_id;
      
      
      return {
        id: friendship.id,
        userId: friendship.user_id,
        friendId: actualFriendId, // This should be the actual friend's ID, not always friend_id
        status: friendship.status,
        createdAt: new Date(friendship.created_at),
        // Include friend profile data
        name: friendProfile?.name || `User ${actualFriendId.slice(0, 8)}`,
        username: friendProfile?.username,
        avatar: friendProfile?.avatar,
      };
    });
  }

  static async sendFriendRequest(fromUserId: string, toUserId: string): Promise<Friend> {
    if (!supabase) throw new Error('Supabase not configured');

    // Check if friendship already exists
    const { data: existing } = await supabase
      .from('friends')
      .select('*')
      .or(`and(user_id.eq.${fromUserId},friend_id.eq.${toUserId}),and(user_id.eq.${toUserId},friend_id.eq.${fromUserId})`)
      .single();

    if (existing) {
      throw new Error('Friend request already exists or you are already friends');
    }

    const { data, error } = await supabase
      .from('friends')
      .insert({
        user_id: fromUserId,
        friend_id: toUserId,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    // Create notification for the friend request with actual user name
    try {
      console.log('🔔 Creating friend request notification from', fromUserId, 'to', toUserId);
      
      // Get the sender's name for the notification
      let senderName = 'Someone';
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', fromUserId)
          .single();
        
        if (profile?.name) {
          senderName = profile.name;
        }
      } catch (profileError) {
        console.log('Could not fetch sender profile, using fallback name');
      }
      
      const notification = await NotificationService.createNotification({
        type: 'friend_request',
        fromUserId: fromUserId,
        toUserId: toUserId,
        message: `${senderName} sent you a friend request!`,
        read: false,
        actionUrl: `friend_request:${data.id}` // Include the friend request ID
      });
      console.log('🔔 Notification created successfully:', notification);
    } catch (notificationError) {
      console.error('❌ Failed to create friend request notification:', notificationError);
      // Don't throw here, the friend request was successful
    }

    return {
      id: data.id,
      userId: data.user_id,
      friendId: data.friend_id,
      status: data.status,
      createdAt: new Date(data.created_at),
    };
  }

  static async acceptFriendRequest(friendshipId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    // First get the friendship details to know who to notify
    const { data: friendship, error: fetchError } = await supabase
      .from('friends')
      .select('user_id, friend_id')
      .eq('id', friendshipId)
      .single();

    if (fetchError) throw fetchError;

    const { error } = await supabase
      .from('friends')
      .update({ status: 'accepted' })
      .eq('id', friendshipId);

    if (error) throw error;

    // Dispatch event to refresh friends list
    window.dispatchEvent(new CustomEvent('friendUpdated'));

    // Create notification for the friend acceptance
    try {
      await NotificationService.createNotification({
        type: 'friend_accepted',
        fromUserId: friendship.friend_id, // The person who accepted
        toUserId: friendship.user_id, // The person who originally sent the request
        message: 'Your friend request was accepted!',
        read: false
      });
    } catch (notificationError) {
      console.warn('Failed to create friend acceptance notification:', notificationError);
      // Don't throw here, the friend request was accepted successfully
    }
  }

  static async rejectFriendRequest(friendshipId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('friends')
      .delete()
      .eq('id', friendshipId);

    if (error) throw error;
  }

  static async removeFriend(userId: string, friendId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    // First, find the friendship record(s) to delete
    const { data: friendships, error: findError } = await supabase
      .from('friends')
      .select('id')
      .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);

    if (findError) throw findError;

    if (!friendships || friendships.length === 0) {
      throw new Error('No friendship found to remove');
    }

    console.log('🔍 Found friendship records to delete:', friendships);

    // Delete each friendship record by ID
    for (const friendship of friendships) {
      const { error: deleteError } = await supabase
        .from('friends')
        .delete()
        .eq('id', friendship.id);

      if (deleteError) {
        console.error('❌ Error deleting friendship:', friendship.id, deleteError);
        throw deleteError;
      }

      console.log('✅ Deleted friendship record:', friendship.id);
    }

    console.log('✅ All friend relationships deleted successfully');

    // Dispatch event to refresh friends list
    window.dispatchEvent(new CustomEvent('friendUpdated'));
  }

  static async getFriendRequests(userId: string): Promise<Friend[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('friends')
      .select(`
        *,
        user_profile:user_id (
          id,
          name,
          username,
          avatar
        )
      `)
      .eq('friend_id', userId)
      .eq('status', 'pending');

    if (error) throw error;

    return data.map(request => ({
      id: request.id,
      userId: request.user_id,
      friendId: request.friend_id,
      status: request.status,
      createdAt: new Date(request.created_at),
    }));
  }

  static async areFriends(userId: string, otherUserId: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('friends')
      .select('id')
      .or(`and(user_id.eq.${userId},friend_id.eq.${otherUserId}),and(user_id.eq.${otherUserId},friend_id.eq.${userId})`)
      .eq('status', 'accepted')
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    return !!data;
  }
}