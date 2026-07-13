import { supabase } from '../lib/supabase';

export interface Comment {
  id: string;
  memory_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_profile?: {
    id: string;
    name: string;
    username: string;
    avatar: string;
  };
}

export class CommentService {
  static async addComment(memoryId: string, userId: string, content: string): Promise<Comment> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_comments')
      .insert({
        memory_id: memoryId,
        user_id: userId,
        content: content.trim(),
      })
      .select(`
        *,
        user_profile:user_id (
          id,
          name,
          username,
          avatar
        )
      `)
      .single();

    if (error) throw error;
    return data;
  }

  static async getComments(memoryId: string): Promise<Comment[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_comments')
      .select(`
        *,
        user_profile:user_id (
          id,
          name,
          username,
          avatar
        )
      `)
      .eq('memory_id', memoryId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data;
  }

  static async deleteComment(commentId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_comments')
      .delete()
      .match({
        id: commentId,
        user_id: userId,
      });

    if (error) throw error;
  }

  static async getCommentCount(memoryId: string): Promise<number> {
    if (!supabase) throw new Error('Supabase not configured');

    const { count, error } = await supabase
      .from('memory_comments')
      .select('*', { count: 'exact', head: true })
      .eq('memory_id', memoryId);

    if (error) throw error;
    return count || 0;
  }

  static async getUserComments(userId: string): Promise<Comment[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_comments')
      .select(`
        *,
        user_profile:user_id (
          id,
          name,
          username,
          avatar
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
}
