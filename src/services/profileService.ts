import { supabase } from '../lib/supabase';
import { User } from '../types';

export class ProfileService {
  static async getProfile(userId: string): Promise<User | null> {
    if (!supabase) throw new Error('Supabase not configured');

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile not found - try to create it
          console.log('Profile not found, attempting to create...');
          try {
            // Get user email from auth
            const { data: { user } } = await supabase.auth.getUser();
            const email = user?.email || 'user@example.com';
            
            const { error: insertError } = await supabase
              .from('profiles')
              .insert({
                id: userId,
                email: email,
                name: email.split('@')[0] || 'User',
              });

            if (insertError) {
              console.error('Error creating profile:', insertError);
              return null;
            }
            
            // Try to fetch again
            const { data: newData, error: newError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .single();
              
            if (newError) {
              console.error('Error after creating profile:', newError);
              return null;
            }
            
            return {
              id: newData.id,
              name: newData.name,
              username: newData.username,
              avatar: newData.avatar,
              bio: newData.bio,
            };
          } catch (createError) {
            console.error('Error creating profile:', createError);
            return null;
          }
        }
        console.error('Profile fetch error:', error);
        return null;
      }

      return {
        id: data.id,
        name: data.name,
        username: data.username,
        avatar: data.avatar,
        bio: data.bio,
      };
    } catch (err) {
      console.error('Unexpected error in getProfile:', err);
      return null;
    }
  }

  static async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    if (!supabase) throw new Error('Supabase not configured');

    // First, check if profile exists
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, email')
      .eq('id', userId)
      .single();

    // If profile doesn't exist, create it first
    if (!existingProfile) {
      console.log('Profile does not exist, creating...');
      
      // Get user email from auth
      const { data: { user } } = await supabase.auth.getUser();
      const email = user?.email || 'user@example.com';
      
      const { error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email: email,
          name: updates.name || 'User',
          username: updates.username || null,
          bio: updates.bio || null,
          avatar: updates.avatar || null,
        });

      if (insertError) {
        console.error('Error creating profile:', insertError);
        throw new Error(`Failed to create profile: ${insertError.message}`);
      }

      // Fetch the newly created profile
      const { data: newProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (fetchError) {
        throw new Error(`Failed to fetch new profile: ${fetchError.message}`);
      }

      return {
        id: newProfile.id,
        name: newProfile.name,
        username: newProfile.username,
        avatar: newProfile.avatar,
        bio: newProfile.bio,
      };
    }

    // Profile exists, update it
    const updateData: any = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.username !== undefined) updateData.username = updates.username;
    if (updates.avatar !== undefined) updateData.avatar = updates.avatar;
    if (updates.bio !== undefined) updateData.bio = updates.bio;

    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('Profile update error:', error);
      
      // If error is "no rows returned", fetch the profile to confirm it exists
      if (error.code === 'PGRST116') {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (profileData) {
          // Profile exists, return it
          return {
            id: profileData.id,
            name: profileData.name,
            username: profileData.username,
            avatar: profileData.avatar,
            bio: profileData.bio,
          };
        }
      }
      
      throw new Error(`Failed to update profile: ${error.message}`);
    }

    return {
      id: data.id,
      name: data.name,
      username: data.username,
      avatar: data.avatar,
      bio: data.bio,
    };
  }

  static async searchProfiles(query: string): Promise<User[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, username, avatar')
      .ilike('name', `%${query}%`)
      .limit(10);

    if (error) throw error;

    return data.map(profile => ({
      id: profile.id,
      name: profile.name,
      username: profile.username,
      avatar: profile.avatar,
    }));
  }

  static async searchByUsername(username: string): Promise<User[]> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, username, avatar')
      .ilike('username', `%${username}%`)
      .limit(10);

    if (error) throw error;

    return data.map(profile => ({
      id: profile.id,
      name: profile.name,
      username: profile.username,
      avatar: profile.avatar,
    }));
  }

  static async findByUsername(username: string): Promise<User | null> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, username, avatar')
      .eq('username', username)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null; // No user found
      }
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      username: data.username,
      avatar: data.avatar,
    };
  }

  static async checkUsernameAvailability(username: string): Promise<boolean> {
    if (!supabase) throw new Error('Supabase not configured');

    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    if (error && error.code === 'PGRST116') {
      // Not found - username is available
      return true;
    }

    if (error) {
      console.warn('Error checking username availability:', error);
      // If there's an error, assume it's available to not block the user
      return true;
    }

    // Found a user with this username - not available
    return false;
  }

  static async uploadAvatar(userId: string, file: File): Promise<string> {
    if (!supabase) throw new Error('Supabase not configured');

    try {
      // Delete old avatar if exists
      const { data: existingFiles } = await supabase.storage
        .from('avatars')
        .list(userId);

      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map(file => `${userId}/${file.name}`);
        await supabase.storage.from('avatars').remove(filesToDelete);
      }

      // Upload new avatar
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/avatar-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw new Error('Failed to upload avatar');
    }
  }

  static async deleteAvatar(userId: string, avatarUrl: string): Promise<void> {
    if (!supabase) throw new Error('Supabase not configured');

    try {
      // Extract file path from URL
      const urlParts = avatarUrl.split('/avatars/');
      if (urlParts.length < 2) {
        throw new Error('Invalid avatar URL');
      }

      const filePath = urlParts[1];

      const { error } = await supabase.storage
        .from('avatars')
        .remove([filePath]);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting avatar:', error);
      throw new Error('Failed to delete avatar');
    }
  }
}