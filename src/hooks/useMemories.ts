import { useState, useMemo } from 'react';
import { Memory, FilterOptions } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { MemoryService } from '../services/memoryService';
import React from 'react';

// Local storage key for memories
const MEMORIES_STORAGE_KEY = 'momentary_memories';

// Helper functions for local storage
const saveMemoriesToLocal = (memories: Memory[]) => {
  try {
    localStorage.setItem(MEMORIES_STORAGE_KEY, JSON.stringify(memories.map(memory => ({
      ...memory,
      date: memory.date ? memory.date.toISOString() : new Date().toISOString(), // Convert date to string for storage
      createdAt: memory.createdAt ? memory.createdAt.toISOString() : undefined // Convert createdAt if it exists
    }))));
  } catch (error) {
    console.error('Failed to save memories to local storage:', error);
  }
};

const loadMemoriesFromLocal = (): Memory[] => {
  try {
    const stored = localStorage.getItem(MEMORIES_STORAGE_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    return parsed.map((memory: any) => {
      // Safely convert date strings back to Date objects
      let date: Date;
      if (memory.date) {
        date = new Date(memory.date);
        // Validate the date
        if (isNaN(date.getTime())) {
          console.warn('Invalid date in localStorage memory, using current date:', memory.date);
          date = new Date();
        }
      } else {
        date = new Date();
      }
      
      // Safely convert createdAt if it exists
      let createdAt: Date | undefined;
      if (memory.createdAt) {
        createdAt = new Date(memory.createdAt);
        // Validate the date
        if (isNaN(createdAt.getTime())) {
          console.warn('Invalid createdAt in localStorage memory:', memory.createdAt);
          createdAt = undefined;
        }
      }
      
      return {
        ...memory,
        date,
        createdAt
      };
    });
  } catch (error) {
    console.error('Failed to load memories from local storage:', error);
    return [];
  }
};

export const useMemories = () => {
  const { user } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    privacy: 'all'
  });

  // Clear all localStorage data on first load to remove any old mock data
  React.useEffect(() => {
    const hasClearedStorage = localStorage.getItem('momentary_storage_cleared');
    if (!hasClearedStorage) {
      // Clear all app-related localStorage
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
          key.startsWith('momentary_') || 
          key.includes('mock') || 
          key === 'local_friends' ||
          key === 'local_invite_codes' ||
          key.startsWith('invite_code_')
        ) && !key.startsWith('momentary_onboarding_done_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      localStorage.setItem('momentary_storage_cleared', 'true');
      console.log('Cleared old localStorage data:', keysToRemove);
    }
  }, []);

  const loadMemories = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load local memories first
      const localMemories = loadMemoriesFromLocal();
      
      // If no Supabase connection, use only local memories
      if (!MemoryService.isConfigured() || !user) {
        console.log('No Supabase connection or user - using local data only');
        
        // Use only local memories
        const localMemoriesSorted = [...localMemories];
        localMemoriesSorted.sort((a, b) => b.date.getTime() - a.date.getTime());
        
        setMemories(localMemoriesSorted);
        saveMemoriesToLocal(localMemoriesSorted);
      } else {
        // User is logged in and Supabase is configured - try database
        try {
          const data = await MemoryService.getMemories();
          
          // Merge database memories with local memories
          // Keep local memories that aren't in database (guest memories, offline memories)
          const mergedMemories = [...data];
          
          localMemories.forEach(localMemory => {
            // Add local memory if it's not already in database
            const existsInDb = data.some(dbMemory => dbMemory.id === localMemory.id);
            if (!existsInDb) {
              mergedMemories.push(localMemory);
            }
          });
          
          // Sort by date (newest first)
          mergedMemories.sort((a, b) => b.date.getTime() - a.date.getTime());
          
          setMemories(mergedMemories);
          // Save merged memories to local storage
          saveMemoriesToLocal(mergedMemories);
        } catch (dbError) {
          console.warn('Database load failed, using local data only:', dbError);
          // Fallback to local data only
          const fallbackMemories = [...localMemories];
          fallbackMemories.sort((a, b) => b.date.getTime() - a.date.getTime());
          setMemories(fallbackMemories);
          saveMemoriesToLocal(fallbackMemories);
        }
      }
    } catch (err) {
      console.error('Error loading memories:', err);
      setError(err instanceof Error ? err.message : 'Failed to load memories');
      // Final fallback to empty array
      console.log('Using final fallback to empty array');
      setMemories([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    loadMemories();
  }, [loadMemories]); // Re-run when user changes (login/logout)

  // Listen for memory updates to refresh the list
  React.useEffect(() => {
    const handleMemoriesUpdated = () => {
      console.log('🔄 Memories updated event received, reloading...');
      loadMemories();
    };

    window.addEventListener('memoriesUpdated', handleMemoriesUpdated);
    
    return () => {
      window.removeEventListener('memoriesUpdated', handleMemoriesUpdated);
    };
  }, [loadMemories]); // Re-run when loadMemories changes

  const filteredMemories = useMemo(() => {
    return memories.filter(memory => {
      // Privacy filter
      if (filters.privacy !== 'all' && memory.privacy !== filters.privacy) {
        return false;
      }
      
      // Search filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        const matchesTitle = memory.title?.toLowerCase().includes(searchLower);
        const matchesContent = memory.content.toLowerCase().includes(searchLower);
        const matchesTags = memory.tags?.some(tag => tag.toLowerCase().includes(searchLower));
        const matchesLocation = memory.location?.toLowerCase().includes(searchLower);
        
        if (!matchesTitle && !matchesContent && !matchesTags && !matchesLocation) {
          return false;
        }
      }
      
      // Date range filter
      if (filters.dateRange?.start && memory.date < filters.dateRange.start) {
        return false;
      }
      if (filters.dateRange?.end && memory.date > filters.dateRange.end) {
        return false;
      }
      
      // Mood filter
      if (filters.mood && memory.mood !== filters.mood) {
        return false;
      }
      
      return true;
    });
  }, [memories, filters]);

  const addMemory = async (memory: Omit<Memory, 'id'>) => {
    try {
      // If user is logged in and Supabase is configured, save to database first
      if (MemoryService.isConfigured() && user) {
        try {
          const savedMemory = await MemoryService.createMemory({
            ...memory,
            userId: user.id
          });
          
          // Add to local state with database ID
          setMemories(prev => [savedMemory, ...prev]);
          
          // Save to local storage
          const updatedMemories = [savedMemory, ...memories];
          saveMemoriesToLocal(updatedMemories);
          
          // Trigger a refresh to ensure feed shows the new memory
          window.dispatchEvent(new CustomEvent('memoriesUpdated'));
          
          return savedMemory;
        } catch (dbError) {
          console.error('Failed to save to database:', dbError);
          throw dbError; // Don't fall back to local, fail properly
        }
      } else {
        // Fallback for guest users or when Supabase is not configured
        const newMemory: Memory = {
          ...memory,
          id: `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          userId: 'guest',
          date: memory.date || new Date() // Ensure date is set properly
        };

        // Add to local state
        setMemories(prev => [newMemory, ...prev]);
        
        // Save to local storage
        const updatedMemories = [newMemory, ...memories];
        saveMemoriesToLocal(updatedMemories);

        return newMemory;
      }
    } catch (error) {
      console.error('Error adding memory:', error);
      throw error;
    }
  };

  const deleteMemory = async (memoryId: string) => {
    try {
      // Remove from local state immediately
      setMemories(prev => prev.filter(m => m.id !== memoryId));
      
      // Update local storage
      const updatedMemories = memories.filter(m => m.id !== memoryId);
      saveMemoriesToLocal(updatedMemories);

      // Try to delete from database if available
      if (MemoryService.isConfigured() && user) {
        try {
          await MemoryService.deleteMemory(memoryId);
        } catch (dbError) {
          console.warn('Failed to delete from database:', dbError);
        }
      }
    } catch (error) {
      console.error('Error deleting memory:', error);
      throw error;
    }
  };

  const updateMemory = async (memoryId: string, updatedMemory: Partial<Memory>) => {
    try {
      // Update local state immediately
      setMemories(prev => prev.map(m => 
        m.id === memoryId ? { ...m, ...updatedMemory } : m
      ));
      
      // Update local storage
      const updatedMemories = memories.map(m => 
        m.id === memoryId ? { ...m, ...updatedMemory } : m
      );
      saveMemoriesToLocal(updatedMemories);

      // Try to update in database if available
      if (MemoryService.isConfigured() && user) {
        try {
          await MemoryService.updateMemory(memoryId, updatedMemory);
        } catch (dbError) {
          console.warn('Failed to update in database:', dbError);
        }
      }
    } catch (error) {
      console.error('Error updating memory:', error);
      throw error;
    }
  };

  const removeTaggedMemory = async (memoryId: string) => {
    try {
      // Remove from local state immediately
      setMemories(prev => prev.filter(m => m.id !== memoryId));
      
      // Update local storage
      const updatedMemories = memories.filter(m => m.id !== memoryId);
      saveMemoriesToLocal(updatedMemories);

      // Try to remove from database if available
      if (MemoryService.isConfigured() && user) {
        try {
          await MemoryService.removeTaggedMemory(memoryId);
        } catch (dbError) {
          console.warn('Failed to remove from database:', dbError);
        }
      }
    } catch (error) {
      console.error('Error removing tagged memory:', error);
      throw error;
    }
  };

  const updateFilters = (newFilters: Partial<FilterOptions>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return {
    memories: filteredMemories,
    loading,
    error,
    filters,
    addMemory,
    deleteMemory,
    updateMemory,
    removeTaggedMemory,
    updateFilters
  };
};