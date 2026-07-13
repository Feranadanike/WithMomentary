import { supabase } from '../lib/supabase';

export interface Like {
  id: string;
  memory_id: string;
  user_id: string;
  created_at: string;
}

export class LikeService {
  static async addLike(memoryId: string, userId: string): Promise<Like> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_likes')
      .insert({
        memory_id: memoryId,
        user_id: userId,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async removeLike(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_likes')
      .delete()
      .match({
        memory_id: memoryId,
        user_id: userId,
      });

    if (error) throw error;
  }

  static async getLikes(memoryId: string): Promise<Like[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_likes')
      .select('*')
      .eq('memory_id', memoryId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async getUserLikes(userId: string): Promise<Like[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_likes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  static async isLiked(memoryId: string, userId: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_likes')
      .select('id')
      .match({
        memory_id: memoryId,
        user_id: userId,
      })
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No like found
        return false;
      }
      throw error;
    }

    return !!data;
  }

  static async getLikeCount(memoryId: string): Promise<number> {
    if (!supabase) throw new Error('Supabase not configured');

    const { count, error } = await supabase
      .from('memory_likes')
      .select('*', { count: 'exact', head: true })
      .eq('memory_id', memoryId);

    if (error) throw error;
    return count || 0;
  }
}
