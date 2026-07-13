import { supabase } from '../lib/supabase';
import { NotificationService } from './notificationService';

export class InviteService {
  static async getOrCreateInviteCode(userId: string): Promise<string> {
    if (!supabase) {
      console.log('🔧 Supabase not available, using local fallback');
      return this.generatePersistentFallbackCode(userId);
    }

    try {
      console.log('📡 Getting invite code from Supabase for user:', userId);
      const { data, error } = await supabase.rpc('get_or_create_invite_code', {
        user_uuid: userId
      });

      if (error) {
        console.error('Supabase invite code error:', error);
        throw error;
      }
      
      console.log('✅ Got invite code from Supabase:', data);
      return data;
    } catch (err) {
      console.error('Error getting invite code from Supabase, falling back to local:', err);
      return this.generatePersistentFallbackCode(userId);
    }
  }

  static async useInviteCode(
    code: string,
    userId: string
  ): Promise<{ success: boolean; message: string; error?: string }> {
    if (!supabase) {
      return {
        success: false,
        message: 'Supabase client not available',
        error: 'Database connection required'
      };
    }

    try {
      console.log('📡 Using invite code via Supabase:', code, 'for user:', userId);
      
      // Use Supabase RPC function to handle invite code usage
      const { data, error } = await supabase.rpc('use_invite_code', {
        code_to_use: code,
        joining_user_id: userId
      });

      if (error) {
        console.error('Supabase invite code error:', error);
        throw error;
      }

      console.log('✅ Invite code used successfully via Supabase:', data);
      return {
        success: true,
        message: 'Successfully connected using invite code',
        ...data
      };
    } catch (err) {
      console.error('Error using invite code:', err);
      return {
        success: false,
        message: 'Failed to use invite code',
        error: err instanceof Error ? err.message : String(err)
      };
    }
  }

  static async getInviteCodeStats(userId: string): Promise<{ code: string; usedCount: number; createdAt: Date } | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('invite_codes')
        .select('code, used_count, created_at')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }

      return {
        code: data.code,
        usedCount: data.used_count,
        createdAt: new Date(data.created_at)
      };
    } catch (err) {
      console.error('Error getting invite code stats:', err);
      return null;
    }
  }

  private static generatePersistentFallbackCode(userId: string): string {
    const existingCode = localStorage.getItem(`invite_code_${userId}`);
    if (existingCode) return existingCode;

    const code = this.generateRandomCode();
    localStorage.setItem(`invite_code_${userId}`, code);

    const localCodes = this.getLocalInviteCodes();
    localCodes[code] = userId;
    localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));

    return code;
  }

  private static generateRandomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private static getLocalInviteCodes(): { [code: string]: string } {
    try {
      const stored = localStorage.getItem('local_invite_codes');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  }

  private static async addLocalFriend(userId: string, friendId: string): Promise<void> {
    try {
      // Instead of automatically adding friends, create a friend request notification
      // Get user profiles for notification messages
      const joiningUserProfile = await this.getUserProfile(userId);

      // Create a friend request notification for the code owner
      try {
        if (supabase) {
          await NotificationService.createNotification({
            type: 'friend_request',
            fromUserId: userId,
            toUserId: friendId,
            message: `${joiningUserProfile?.name || 'Someone'} wants to be your friend (used your invite code)`
          });
        } else {
          // Fallback to local notifications
          this.createLocalNotification({
            type: 'friend_request',
            fromUserId: userId,
            toUserId: friendId,
            message: `${joiningUserProfile?.name || 'Someone'} wants to be your friend (used your invite code)`
          });
        }
      } catch (notifError) {
        console.error('Error creating friend notifications:', notifError);
      }

      // Dispatch event to refresh friends list
      window.dispatchEvent(new CustomEvent('friendUpdated'));
    } catch (err) {
      console.error('Error adding local friend:', err);
    }
  }

  private static async getUserProfile(userId: string): Promise<{ name: string } | null> {
    if (!supabase) return null;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', userId)
        .single();
      
      if (error) return null;
      return data;
    } catch {
      return null;
    }
  }

  private static createLocalNotification(notification: {
    type: string;
    fromUserId: string;
    toUserId: string;
    message: string;
  }): void {
    try {
      const localNotification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...notification,
        timestamp: new Date(),
      };

      // Save to the target user's localStorage
      const targetNotifications = JSON.parse(
        localStorage.getItem(`notifications_${notification.toUserId}`) || '[]'
      );
      targetNotifications.unshift(localNotification);
      localStorage.setItem(
        `notifications_${notification.toUserId}`,
        JSON.stringify(targetNotifications)
      );

      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('localNotificationAdded', { 
        detail: localNotification 
      }));
    } catch (err) {
      console.error('Error creating local notification:', err);
    }
  }

  static async deactivateInviteCode(userId: string): Promise<void> {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('invite_codes')
        .update({ is_active: false })
        .eq('user_id', userId);

      if (error) throw error;
    } catch (err) {
      console.error('Error deactivating invite code:', err);
      throw err;
    }
  }

  static async regenerateInviteCode(userId: string): Promise<string> {
    if (!supabase) {
      console.log('🔄 Regenerating invite code locally (no Supabase)');
      const oldCode = localStorage.getItem(`invite_code_${userId}`);
      if (oldCode) {
        const localCodes = this.getLocalInviteCodes();
        delete localCodes[oldCode];
        localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));
        localStorage.removeItem(`invite_code_${userId}`);
      }
      return this.generatePersistentFallbackCode(userId);
    }

    try {
      console.log('🔄 Regenerating invite code via Supabase');
      await this.deactivateInviteCode(userId);
      const newCode = await this.getOrCreateInviteCode(userId);
      console.log('✅ Regenerated invite code:', newCode);
      return newCode;
    } catch (err) {
      console.error('Error regenerating invite code via Supabase, falling back to local:', err);
      // Fallback to local regeneration
      const oldCode = localStorage.getItem(`invite_code_${userId}`);
      if (oldCode) {
        const localCodes = this.getLocalInviteCodes();
        delete localCodes[oldCode];
        localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));
        localStorage.removeItem(`invite_code_${userId}`);
      }
      return this.generatePersistentFallbackCode(userId);
    }
  }
}