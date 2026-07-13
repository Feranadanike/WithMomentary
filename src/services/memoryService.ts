import { supabase } from '../lib/supabase';
import { Memory } from '../types';
import { MemoryTagService } from './memoryTagService';
import { ProfileService } from './profileService';
import { NotificationService } from './notificationService';

export class MemoryService {
  static isConfigured(): boolean {
    return !!supabase;
  }

  static async getMemories(userId?: string): Promise<Memory[]> {
    if (!supabase) {
      console.log('Supabase not configured - service will use fallback');
      throw new Error('Supabase not configured');
    }

    let query = supabase
      .from('memories')
      .select(`
        *,
        profiles:user_id (
          id,
          name,
          avatar
        )
      `)
      .order('memory_date', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Load tagged users for each memory
    const memoriesWithTags = await Promise.all(data.map(async (memory) => {
      // Get tagged users for this memory
      const { data: memoryTags } = await supabase
        .from('memory_tags')
        .select('tagged_user_id')
        .eq('memory_id', memory.id);

      return {
        id: memory.id,
        userId: memory.user_id,
        type: memory.type,
        title: memory.title,
        content: memory.content,
        date: new Date(memory.memory_date || memory.created_at), // Use custom memory_date if available
        createdAt: new Date(memory.created_at), // When it was actually posted
        mood: memory.mood,
        tags: memory.tags,
        friends: memory.friends,
        location: memory.location,
        privacy: memory.privacy,
        imageUrl: memory.image_url,
        audioUrl: memory.audio_url,
        videoUrl: memory.video_url,
        taggedUsers: memoryTags?.map(tag => tag.tagged_user_id) || [],
      };
    }));

    return memoriesWithTags;
  }

  static async createMemory(memory: Omit<Memory, 'id'>): Promise<Memory> {
    if (!supabase) {
      throw new Error('Supabase not configured - cannot create memory');
    }

    console.log('MemoryService: Creating memory with data:', memory);

    // First create the memory (without tagged_users - that goes in memory_tags table)
    const { data: memoryData, error: memoryError } = await supabase
      .from('memories')
      .insert({
        user_id: memory.userId!,
        type: memory.type,
        title: memory.title,
        content: memory.content,
        memory_date: memory.date ? memory.date.toISOString() : new Date().toISOString(), // Custom memory date
        mood: memory.mood,
        tags: memory.tags || [],
        friends: memory.friends || [],
        location: memory.location,
        privacy: memory.privacy,
        image_url: memory.imageUrl,
        audio_url: memory.audioUrl,
        video_url: memory.videoUrl,
      })
      .select()
      .single();

    if (memoryError) {
      console.error('MemoryService: Database insert failed:', memoryError);
      throw memoryError;
    }

    console.log('MemoryService: Memory created in database:', memoryData);

    const createdMemory: Memory = {
      id: memoryData.id,
      userId: memoryData.user_id,
      type: memoryData.type,
      title: memoryData.title,
      content: memoryData.content,
      date: new Date(memoryData.memory_date || memoryData.created_at), // Use custom memory_date
      createdAt: new Date(memoryData.created_at), // When it was actually posted
      mood: memoryData.mood,
      tags: memoryData.tags,
      friends: memoryData.friends,
      location: memoryData.location,
      privacy: memoryData.privacy,
      imageUrl: memoryData.image_url,
      audioUrl: memoryData.audio_url,
      videoUrl: memoryData.video_url,
      taggedUsers: [], // Will be populated after memory tags are created
    };

    // Handle tagged users if any
    if (memory.taggedUsers && memory.taggedUsers.length > 0) {
      try {
        console.log('MemoryService: Processing tagged users:', memory.taggedUsers);
        // memory.taggedUsers now contains user IDs directly
        const taggedUserIds: string[] = memory.taggedUsers;
        
        console.log('MemoryService: Using tagged user IDs directly:', taggedUserIds);

        // Add memory tags for found users
        if (taggedUserIds.length > 0) {
          console.log('MemoryService: Adding memory tags for users:', taggedUserIds);
          await MemoryTagService.bulkAddMemoryTags(createdMemory.id, taggedUserIds);
          console.log('MemoryService: Memory tags added successfully');
          
          // Create notifications for tagged users
          console.log('MemoryService: Creating notifications for tagged users...');
          for (const taggedUserId of taggedUserIds) {
            try {
              // Get the tagged user's profile for the notification message
              const { data: taggedUserProfile } = await supabase
                .from('profiles')
                .select('name, username')
                .eq('id', taggedUserId)
                .single();

              const taggedUserName = taggedUserProfile?.name || taggedUserProfile?.username || 'Someone';
              
              // Get the memory creator's profile for the notification message
              const { data: creatorProfile } = await supabase
                .from('profiles')
                .select('name, username')
                .eq('id', memory.userId)
                .single();

              const creatorName = creatorProfile?.name || creatorProfile?.username || 'Someone';

              // Create notification
              await NotificationService.createNotification({
                type: 'memory_shared',
                fromUserId: memory.userId!,
                toUserId: taggedUserId,
                memoryId: createdMemory.id,
                message: `${creatorName} tagged you in a memory: "${memory.title}"`,
                actionUrl: `memory:${createdMemory.id}`,
                read: false
              });

              console.log(`MemoryService: Notification created for user ${taggedUserId}`);
            } catch (notifError) {
              console.error(`MemoryService: Failed to create notification for user ${taggedUserId}:`, notifError);
              // Don't fail the memory creation if notification fails
            }
          }
          
          // Update the createdMemory with tagged users
          createdMemory.taggedUsers = taggedUserIds;
        }
      } catch (err) {
        console.warn('Error adding memory tags:', err);
        // Don't fail the memory creation if tagging fails
      }
    }

    console.log('MemoryService: Memory creation completed:', createdMemory);
    return createdMemory;
  }

  static async updateMemory(id: string, updates: Partial<Memory>): Promise<Memory> {
    if (!supabase) throw new Error('Supabase not configured');

    const updateData: any = {
      title: updates.title,
      content: updates.content,
      mood: updates.mood,
      tags: updates.tags,
      friends: updates.friends,
      location: updates.location,
      privacy: updates.privacy,
      image_url: updates.imageUrl,
      audio_url: updates.audioUrl,
      video_url: updates.videoUrl,
    };

    // Add memory_date if provided
    if (updates.date) {
      updateData.memory_date = updates.date.toISOString();
    }

    const { data, error } = await supabase
      .from('memories')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      userId: data.user_id,
      type: data.type,
      title: data.title,
      content: data.content,
      date: new Date(data.memory_date || data.created_at), // Use custom memory_date
      createdAt: new Date(data.created_at), // When it was actually posted
      mood: data.mood,
      tags: data.tags,
      friends: data.friends,
      location: data.location,
      privacy: data.privacy,
      imageUrl: data.image_url,
      audioUrl: data.audio_url,
      videoUrl: data.video_url,
    };
  }

  static async deleteMemory(id: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memories')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  static async likeMemory(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_likes')
      .insert({
        memory_id: memoryId,
        user_id: userId,
      });

    if (error) throw error;
  }

  static async unlikeMemory(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    const { error } = await supabase
      .from('memory_likes')
      .delete()
      .eq('memory_id', memoryId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  static async getMemoryLikes(memoryId: string): Promise<string[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('memory_likes')
      .select('user_id')
      .eq('memory_id', memoryId);

    if (error) throw error;

    return data.map(like => like.user_id);
  }

  static async removeUserFromMemoryTimeline(memoryId: string, userId: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    // Remove the memory tag - this will hide the memory from the user's timeline
    await MemoryTagService.removeMemoryTag(memoryId, userId);
  }

  static async removeTaggedMemory(memoryId: string): Promise<void> {
    if (!supabase) {
      console.log('Supabase not configured - removing tagged memory locally');
      return;
    }

    // Remove the memory tag - this will hide the memory from the user's timeline
    // Note: This assumes the current user is the one being removed from the memory
    // In a real implementation, you might want to pass the userId as a parameter
    await MemoryTagService.removeMemoryTag(memoryId, 'current_user_id');
  }

  static async getMemoriesWithTags(userId?: string): Promise<Memory[]> {
    if (!supabase) throw new Error('Supabase not configured');

    // Get memories that the user owns or is tagged in
    let query = supabase
      .from('memories')
      .select(`
        *,
        profiles:user_id (
          id,
          name,
          username,
          avatar
        ),
        memory_tags!inner (
          tagged_user_id
        )
      `)
      .order('created_at', { ascending: false });

    if (userId) {
      // Get memories where user is the owner OR tagged
      query = query.or(`user_id.eq.${userId},memory_tags.tagged_user_id.eq.${userId}`);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Process and deduplicate memories
    const memoryMap = new Map<string, Memory>();
    
    data.forEach(memory => {
      if (!memoryMap.has(memory.id)) {
        memoryMap.set(memory.id, {
          id: memory.id,
          userId: memory.user_id,
          type: memory.type,
          title: memory.title,
          content: memory.content,
          date: new Date(memory.created_at),
          mood: memory.mood,
          tags: memory.tags,
          friends: memory.friends,
          location: memory.location,
          privacy: memory.privacy,
          imageUrl: memory.image_url,
          videoUrl: memory.video_url,
          taggedUsers: [],
          isTaggedMemory: memory.user_id !== userId,
        });
      }
    });

    return Array.from(memoryMap.values());
  }
}