import { supabase } from '../lib/supabase';

export class StorageService {
  static async uploadImage(file: File, userId: string): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from('memory-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Error uploading image:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('memory-images')
      .getPublicUrl(data.path);

    console.log('Image uploaded successfully:', publicUrl);
    return publicUrl;
  }

  static async uploadAudio(file: File, userId: string): Promise<string> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from('memory-audio')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Error uploading audio:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('memory-audio')
      .getPublicUrl(data.path);

    console.log('Audio uploaded successfully:', publicUrl);
    return publicUrl;
  }

  static async deleteImage(imageUrl: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Extract file path from URL
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/');
    const fileName = pathParts[pathParts.length - 1];
    const userId = pathParts[pathParts.length - 2];
    const filePath = `${userId}/${fileName}`;

    const { error } = await supabase.storage
      .from('memory-images')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  static async deleteAudio(audioUrl: string): Promise<void> {
    if (!supabase) {
      throw new Error('Supabase not configured');
    }

    // Extract file path from URL
    const url = new URL(audioUrl);
    const pathParts = url.pathname.split('/');
    const fileName = pathParts[pathParts.length - 1];
    const userId = pathParts[pathParts.length - 2];
    const filePath = `${userId}/${fileName}`;

    const { error } = await supabase.storage
      .from('memory-audio')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting audio:', error);
      throw error;
    }
  }
}
