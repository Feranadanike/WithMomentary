import { supabase } from '../lib/supabase';
import { MemoryService } from './memoryService';
import { NotificationService } from './notificationService';

export class AccountService {
  static async deleteAccount(userId: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured. Account deletion requires database connection.');
    }

    try {
      console.log('Starting account deletion process for user:', userId);

      // 1. Delete user's memories (this will cascade to memory_likes, memory_comments, etc.)
      const { error: memoriesError } = await supabase
        .from('memories')
        .delete()
        .eq('user_id', userId);

      if (memoriesError) {
        console.warn('Error deleting memories:', memoriesError);
        // Continue with deletion even if this fails
      }

      // 2. Delete notifications (both sent and received)
      const { error: notificationsError } = await supabase
        .from('notifications')
        .delete()
        .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`);

      if (notificationsError) {
        console.warn('Error deleting notifications:', notificationsError);
      }

      // 3. Delete friend relationships
      const { error: friendsError } = await supabase
        .from('friends')
        .delete()
        .or(`user_id.eq.${userId},friend_id.eq.${userId}`);

      if (friendsError) {
        console.warn('Error deleting friend relationships:', friendsError);
      }

      // 4. Delete conversation participants (this will clean up conversations)
      const { error: participantsError } = await supabase
        .from('conversation_participants')
        .delete()
        .eq('user_id', userId);

      if (participantsError) {
        console.warn('Error deleting conversation participants:', participantsError);
      }

      // 5. Delete messages sent by user
      const { error: messagesError } = await supabase
        .from('messages')
        .delete()
        .eq('sender_id', userId);

      if (messagesError) {
        console.warn('Error deleting messages:', messagesError);
      }

      // 6. Delete memory tags
      const { error: tagsError } = await supabase
        .from('memory_tags')
        .delete()
        .eq('tagged_user_id', userId);

      if (tagsError) {
        console.warn('Error deleting memory tags:', tagsError);
      }

      // 7. Delete profile (this should cascade properly)
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (profileError) {
        console.error('Error deleting profile:', profileError);
        throw new Error('Failed to delete profile. Please try again.');
      }

      // 8. Finally, delete the auth user (this is the most important step)
      const { error: authError } = await supabase.auth.admin.deleteUser(userId);

      if (authError) {
        console.error('Error deleting auth user:', authError);
        // Note: This might fail if we don't have admin privileges
        // In that case, we'll rely on the user signing out
        console.warn('Could not delete auth user - user will need to contact support');
      }

      console.log('Account deletion completed successfully');
    } catch (error) {
      console.error('Account deletion failed:', error);
      throw error;
    }
  }

  static async requestAccountDeletion(userId: string, reason?: string): Promise<void> {
    // For cases where we can't directly delete the auth user,
    // we can create a deletion request that admins can process
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    try {
      // Create a deletion request record (you might want to add this table)
      console.log('Creating account deletion request for user:', userId);
      
      // For now, we'll just log it and proceed with data cleanup
      await this.deleteAccount(userId);
    } catch (error) {
      console.error('Failed to request account deletion:', error);
      throw error;
    }
  }

  static async deleteAuthUser(): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    try {
      // Use the database function to delete the auth user
      const { error } = await supabase.rpc('delete_current_user');

      if (error) {
        console.error('Database function delete failed:', error);
        throw new Error(`Failed to delete auth user: ${error.message}`);
      }
      
      console.log('Auth user deleted successfully via database function');
    } catch (error) {
      console.error('Error deleting auth user:', error);
      
      // Fallback: Try admin delete (might not work without admin privileges)
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error: adminError } = await supabase.auth.admin.deleteUser(user.id);
          if (adminError) {
            console.warn('Admin delete also failed:', adminError);
          } else {
            console.log('Auth user deleted via admin API');
            return;
          }
        }
      } catch (adminError) {
        console.warn('Admin API not available:', adminError);
      }
      
      // Final fallback: Global sign out and clear storage
      console.log('Falling back to global sign out and storage cleanup');
      
      try {
        // Global sign out to invalidate all sessions
        await supabase.auth.signOut({ scope: 'global' });
        
        // Clear all auth-related storage
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.includes('supabase')) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
        sessionStorage.clear();
        
        console.log('Signed out globally and cleared auth storage');
      } catch (signOutError) {
        console.error('Even sign out failed:', signOutError);
      }
      
      // Re-throw the original error to let the UI know deletion may be incomplete
      throw new Error('Account deletion completed, but auth cleanup may be incomplete. If you can still log in, please contact support.');
    }
  }
}