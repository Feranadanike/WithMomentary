import React, { useState } from 'react';
import { Memory } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useFriends } from '../hooks/useFriends';
import { shouldHideFromFeed } from '../utils/dateUtils';
import { MemoryTagService } from '../services/memoryTagService';
import MemoryCard from './MemoryCard';

interface SocialFeedProps {
  memories: Memory[];
  onDeleteMemory?: (memoryId: string) => void;
  onEditMemory?: (memoryId: string, updatedMemory: Partial<Memory>) => void;
}

const SocialFeed: React.FC<SocialFeedProps> = ({ memories, onDeleteMemory, onEditMemory }) => {
  const { user } = useAuth();
  const { friends } = useFriends();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [hiddenTaggedMemories, setHiddenTaggedMemories] = useState<Set<string>>(new Set());
  
  // Helper function to check if a user is a friend
  const isFriend = (userId: string): boolean => {
    return friends.some((friend: any) => friend.friendId === userId);
  };

  // Helper function to check if user is tagged in memory
  const isUserTagged = (memory: Memory): boolean => {
    if (!user) return false;
    
    const userEmail = user.email?.split('@')[0]?.toLowerCase();
    const userId = user.id.toLowerCase();

    return memory.taggedUsers?.some(taggedUsername => {
      const cleanTaggedUsername = taggedUsername.replace('@', '').toLowerCase();
      return cleanTaggedUsername === userEmail || cleanTaggedUsername === userId;
    }) ?? false;
  };

  // Filter memories based on privacy, friendship rules, and 48-hour feed expiry
  const filteredMemories = React.useMemo(() => {
    if (!user || memories.length === 0) {
      return [];
    }

    return memories.filter(memory => {
      const memoryUserId = memory.userId;
      const currentUserId = user.id;
      
      // Skip memories without a userId
      if (!memoryUserId) {
        return false;
      }
      
      // Check if memory should be hidden from feed (after 48 hours)
      // Use createdAt (when posted) not date (when it happened)
      const isExpiredFromFeed = shouldHideFromFeed(memory.createdAt || memory.date);
      if (isExpiredFromFeed) {
        return false;
      }
      
      // Show user's own memories only if they're not private
      const isOwner = memoryUserId === currentUserId;
      if (isOwner) {
        // Private memories should only appear in timeline, not feed
        return memory.privacy !== 'private';
      }

      // Check if the author is a friend
      const isAuthorFriend = isFriend(memoryUserId);
      
      // Check if user is tagged in this memory
      const isTagged = isUserTagged(memory);
      
      // If user is tagged but has hidden this memory from feed, don't show it
      if (isTagged && hiddenTaggedMemories.has(memory.id)) {
        return false;
      }
      
      // For friends memories: show if author is friend OR user is tagged
      if (memory.privacy === 'friends') {
        return isAuthorFriend || isTagged;
      }
      
      // Private memories are never shown to others
      return false;
    });
  }, [memories, user, friends, hiddenTaggedMemories]);

  // Prepare memories for display
  const computedSocialMemories = React.useMemo(() => {
    return filteredMemories.map(memory => ({
      ...memory,
      userId: memory.userId || user?.id || 'guest'
    }));
  }, [filteredMemories, user?.id, refreshTrigger]);

  // Check for stored memory ID to scroll to after page load
  React.useEffect(() => {
    const scrollToMemoryId = sessionStorage.getItem('scrollToMemory');
    if (scrollToMemoryId) {
      // Wait for DOM to be ready
      setTimeout(() => {
        const memoryElement = document.getElementById(`memory-${scrollToMemoryId}`);
        if (memoryElement) {
          memoryElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Add highlight effect
          memoryElement.classList.add('ring-2', 'ring-white/60', 'ring-offset-2');
          setTimeout(() => {
            memoryElement.classList.remove('ring-2', 'ring-white/60', 'ring-offset-2');
          }, 2000);
          
          // Clear the stored ID
          sessionStorage.removeItem('scrollToMemory');
        }
      }, 500);
    }
  }, [computedSocialMemories]);

  // Load hidden tagged memories for current user
  React.useEffect(() => {
    const loadHiddenTaggedMemories = async () => {
      if (!user) {
        setHiddenTaggedMemories(new Set());
        return;
      }

      const hiddenMemoryIds = new Set<string>();
      
      // Check each memory to see if it's tagged and hidden from feed
      for (const memory of memories) {
        const isTagged = isUserTagged(memory);
        if (isTagged && memory.userId !== user.id) {
          // Only check database for memories that have UUIDs (not local IDs)
          if (memory.id.startsWith('local_')) {
            // For local memories, assume not hidden (they're not in database yet)
            continue;
          }
          
          try {
            const status = await MemoryTagService.getMemoryTagStatus(memory.id, user.id);
            if (status.isTagged && status.hiddenFromFeed) {
              hiddenMemoryIds.add(memory.id);
            }
          } catch (error) {
            console.error('Error checking memory tag status:', error);
          }
        }
      }
      
      setHiddenTaggedMemories(hiddenMemoryIds);
    };

    loadHiddenTaggedMemories();
  }, [memories, user, friends]); // Re-run when memories or user changes

  // Listen for memory declined events to force refresh
  React.useEffect(() => {
    const handleMemoryDeclined = (event: CustomEvent) => {
      console.log('🔍 SocialFeed: Memory declined event received:', event.detail);
      // Force a re-render by updating a dummy state
      setRefreshTrigger(prev => prev + 1);
    };

    window.addEventListener('memoryDeclined', handleMemoryDeclined as EventListener);
    
    return () => {
      window.removeEventListener('memoryDeclined', handleMemoryDeclined as EventListener);
    };
  }, []);

  if (computedSocialMemories.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center animate-fade-in">
        <div
          className="rounded-3xl p-8 sm:p-12 border border-white/20 shadow-xl"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)' }}
        >
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-white/20 border border-white/30">
            <span className="text-4xl">📝</span>
          </div>
          <h3 className="text-2xl font-bold text-white mb-3">No memories to show</h3>
          <p className="text-white/80 text-lg">
            Add friends and create memories to see them in your feed!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-white/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-300/15 rounded-full blur-[120px]" />
      </div>
      <div className="relative max-w-2xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-5 feed-mobile">
        {computedSocialMemories.map((memory) => (
          <MemoryCard
            key={memory.id}
            memory={memory}
            onDelete={onDeleteMemory}
            onEdit={onEditMemory}
            variant="feed"
          />
        ))}
      </div>
    </div>
  );
};

export default SocialFeed;