import { supabase } from '../lib/supabase';

export class FeedCleanupService {
  /**
   * Delete memories older than 48 hours from the feed
   * This only affects the feed view, not the timeline
   */
  static async cleanupOldMemories(): Promise<void> {
    if (!supabase) {
      console.warn('Supabase not configured - cannot cleanup old memories');
      return;
    }

    try {
      // Calculate 48 hours ago
      const fortyEightHoursAgo = new Date();
      fortyEightHoursAgo.setHours(fortyEightHoursAgo.getHours() - 48);

      console.log('🧹 Cleaning up memories older than:', fortyEightHoursAgo.toISOString());

      // Delete memories older than 48 hours
      const { error } = await supabase
        .from('memories')
        .delete()
        .lt('created_at', fortyEightHoursAgo.toISOString());

      if (error) {
        console.error('Error cleaning up old memories:', error);
        throw error;
      }

      console.log('✅ Successfully cleaned up old memories');
    } catch (error) {
      console.error('Failed to cleanup old memories:', error);
      throw error;
    }
  }

  /**
   * Get memories that are older than 48 hours (for preview before deletion)
   */
  static async getOldMemories(): Promise<any[]> {
    if (!supabase) {
      console.warn('Supabase not configured - cannot get old memories');
      return [];
    }

    try {
      const fortyEightHoursAgo = new Date();
      fortyEightHoursAgo.setHours(fortyEightHoursAgo.getHours() - 48);

      const { data, error } = await supabase
        .from('memories')
        .select('id, title, created_at')
        .lt('created_at', fortyEightHoursAgo.toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error getting old memories:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Failed to get old memories:', error);
      return [];
    }
  }

  /**
   * Schedule automatic cleanup every hour
   */
  static scheduleCleanup(): void {
    // Run cleanup immediately
    this.cleanupOldMemories();

    // Then run every hour
    setInterval(() => {
      this.cleanupOldMemories();
    }, 60 * 60 * 1000); // 1 hour in milliseconds

    console.log('🕐 Scheduled automatic memory cleanup every hour');
  }
}
