import { supabase } from '../lib/supabase';

export class MemoryTagService {
  static async addMemoryTag(memoryId: string, taggedUserId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .insert({
        memory_id: memoryId,
        tagged_user_id: taggedUserId,
      });

    if (error) throw error;
  }

  static async removeMemoryTag(memoryId: string, taggedUserId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .delete()
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: taggedUserId 
      });

    if (error) throw error;
  }

  static async getMemoryTags(memoryId: string): Promise<string[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_tags')
      .select('tagged_user_id')
      .eq('memory_id', memoryId);

    if (error) throw error;

    return data.map(tag => tag.tagged_user_id);
  }

  static async getUserTaggedMemories(userId: string): Promise<string[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_tags')
      .select('memory_id')
      .eq('tagged_user_id', userId);

    if (error) throw error;

    return data.map(tag => tag.memory_id);
  }

  static async bulkAddMemoryTags(memoryId: string, taggedUserIds: string[]): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');
    if (taggedUserIds.length === 0) return;

    const tags = taggedUserIds.map(userId => ({
      memory_id: memoryId,
      tagged_user_id: userId,
    }));

    const { error } = await supabase
      .from('memory_tags')
      .insert(tags);

    if (error) throw error;
  }

  // Hide a tagged memory from user's feed (but keep the tag)
  static async hideFromFeed(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .update({ hidden_from_feed: true })
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: userId 
      });

    if (error) throw error;
  }

  // Show a tagged memory in user's feed again
  static async showInFeed(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .update({ hidden_from_feed: false })
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: userId 
      });

    if (error) throw error;
  }

  // Add a tagged memory to user's timeline
  static async addToTimeline(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .update({ added_to_timeline: true })
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: userId 
      });

    if (error) throw error;
  }

  // Remove a tagged memory from user's timeline
  static async removeFromTimeline(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_tags')
      .update({ added_to_timeline: false })
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: userId 
      });

    if (error) throw error;
  }

  // Get tagged memories for feed (not hidden)
  static async getUserTaggedMemoriesForFeed(userId: string): Promise<string[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_tags')
      .select('memory_id')
      .eq('tagged_user_id', userId)
      .eq('hidden_from_feed', false);

    if (error) throw error;

    return data.map(tag => tag.memory_id);
  }

  // Get tagged memories for timeline (explicitly added)
  static async getUserTaggedMemoriesForTimeline(userId: string): Promise<string[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_tags')
      .select('memory_id')
      .eq('tagged_user_id', userId)
      .eq('added_to_timeline', true);

    if (error) throw error;

    return data.map(tag => tag.memory_id);
  }

  // Get memory tag status for a user
  static async getMemoryTagStatus(memoryId: string, userId: string): Promise<{
    isTagged: boolean;
    hiddenFromFeed: boolean;
    addedToTimeline: boolean;
  }> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_tags')
      .select('hidden_from_feed, added_to_timeline')
      .match({ 
        memory_id: memoryId, 
        tagged_user_id: userId 
      })
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No tag found
        return { isTagged: false, hiddenFromFeed: false, addedToTimeline: false };
      }
      throw error;
    }

    return {
      isTagged: true,
      hiddenFromFeed: data.hidden_from_feed || false,
      addedToTimeline: data.added_to_timeline || false
    };
  }
}