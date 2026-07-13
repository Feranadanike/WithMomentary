import { ProfileService } from '../services/profileService';

// Cache for user names to avoid repeated API calls
const userNameCache = new Map<string, string>();

/**
 * Get a user's display name from various sources
 */
export const getUserDisplayName = async (userId: string): Promise<string> => {
  // Check cache first
  if (userNameCache.has(userId)) {
    return userNameCache.get(userId)!;
  }

  try {
    // Try to get from profile service
    const profile = await ProfileService.getProfile(userId);
    if (profile?.name) {
      const displayName = profile.name;
      userNameCache.set(userId, displayName);
      return displayName;
    }
    
    if (profile?.username) {
      const displayName = profile.username;
      userNameCache.set(userId, displayName);
      return displayName;
    }
  } catch (error) {
    console.log('Could not fetch profile for user:', userId);
  }

  // Fallback to creating a readable name from the ID
  const fallbackName = createFallbackName(userId);
  userNameCache.set(userId, fallbackName);
  return fallbackName;
};

/**
 * Create a readable name from a user ID
 */
export const createFallbackName = (userId: string): string => {
  // If it looks like an email, use the part before @
  if (userId.includes('@')) {
    return userId.split('@')[0];
  }
  
  // If it's a UUID or long ID, create a more readable version
  if (userId.length > 20) {
    const shortId = userId.slice(0, 8);
    return `User ${shortId}`;
  }
  
  // For shorter IDs, use them as-is but capitalize
  return userId.charAt(0).toUpperCase() + userId.slice(1);
};

/**
 * Synchronous version that uses cached data or creates fallback
 */
export const getUserDisplayNameSync = (userId: string): string => {
  // Check cache first
  if (userNameCache.has(userId)) {
    return userNameCache.get(userId)!;
  }
  
  // Return fallback immediately
  return createFallbackName(userId);
};

/**
 * Clear the user name cache (useful for testing or when users update profiles)
 */
export const clearUserNameCache = () => {
  userNameCache.clear();
};

/**
 * Pre-populate cache with known user data
 */
export const cacheUserName = (userId: string, displayName: string) => {
  userNameCache.set(userId, displayName);
};
