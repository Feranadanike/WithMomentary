import React from 'react';
import { Memory } from '../types';
import { groupMemoriesByDate } from '../utils/dateUtils';
import { MemoryTagService } from '../services/memoryTagService';
import MemoryCard from './MemoryCard';
import HierarchicalTimeline from './HierarchicalTimeline';
import MemoryLightbox from './MemoryLightbox';
import { useAuth } from '../contexts/AuthContext';

interface TimelineProps {
  memories: Memory[];
  onDeleteMemory?: (memoryId: string) => void;
  onEditMemory?: (memoryId: string, updatedMemory: Partial<Memory>) => void;
}

const Timeline: React.FC<TimelineProps> = ({ memories, onDeleteMemory, onEditMemory }) => {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [timelineMemories, setTimelineMemories] = React.useState<Memory[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [expandedDates, setExpandedDates] = React.useState<Set<string>>(new Set());
  const [lightboxMemory, setLightboxMemory] = React.useState<Memory | null>(null);
  const [lightboxIndex, setLightboxIndex] = React.useState(0);
  const { user } = useAuth();
  
  const PREVIEW_COUNT = 4; // Number of memories to show by default
  
  // Load timeline memories with proper database checks
  React.useEffect(() => {
    const loadTimelineMemories = async () => {
      if (!user) {
        setTimelineMemories([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const validMemories: Memory[] = [];

      for (const memory of memories) {
        const isOwner = memory.userId === user.id;
        
        // Always include user's own memories
        if (isOwner) {
          validMemories.push(memory);
          continue;
        }

        // For memories by others, check if user is tagged and has added to timeline
        try {
          const status = await MemoryTagService.getMemoryTagStatus(memory.id, user.id);
          if (status.isTagged && status.addedToTimeline) {
            validMemories.push(memory);
          }
        } catch (error) {
          console.error('Error checking memory tag status for timeline:', error);
        }
      }

      setTimelineMemories(validMemories);
      setLoading(false);
    };

    loadTimelineMemories();
  }, [memories, user]);

  // Use timelineMemories instead of filteredMemories
  const filteredMemories = timelineMemories;
  
  // Group memories by date
  const groupedMemories = React.useMemo(() => {
    return groupMemoriesByDate(filteredMemories);
  }, [filteredMemories]);
  // Filter memories by selected date if one is selected
  const filteredGroupedMemories = selectedDate 
    ? groupedMemories.filter(group => 
        group.date.toDateString() === selectedDate.toDateString()
      )
    : groupedMemories;

  const handleDeleteMemory = async (memoryId: string) => {
    try {
      if (onDeleteMemory) {
        await onDeleteMemory(memoryId);
      }
    } catch (error) {
      console.error('Failed to delete memory:', error);
    }
  };

  const toggleDateGroup = (dateKey: string) => {
    setExpandedDates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateKey)) {
        newSet.delete(dateKey);
      } else {
        newSet.add(dateKey);
      }
      return newSet;
    });
  };

  // Get all memories for lightbox navigation (flattened from grouped)
  const allMemoriesForLightbox = React.useMemo(() => {
    return filteredGroupedMemories.flatMap(group => group.memories);
  }, [filteredGroupedMemories]);

  const handleMemoryClick = (memory: Memory) => {
    const index = allMemoriesForLightbox.findIndex(m => m.id === memory.id);
    if (index !== -1) {
      setLightboxIndex(index);
      setLightboxMemory(memory);
    }
  };

  const handleLightboxClose = () => {
    setLightboxMemory(null);
  };

  const handleLightboxNavigate = (direction: 'prev' | 'next') => {
    let newIndex = lightboxIndex;
    if (direction === 'prev' && lightboxIndex > 0) {
      newIndex = lightboxIndex - 1;
    } else if (direction === 'next' && lightboxIndex < allMemoriesForLightbox.length - 1) {
      newIndex = lightboxIndex + 1;
    }
    
    if (newIndex !== lightboxIndex && allMemoriesForLightbox[newIndex]) {
      setLightboxIndex(newIndex);
      setLightboxMemory(allMemoriesForLightbox[newIndex]);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-dusty-slate/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <span className="text-2xl">⏳</span>
        </div>
        <h3 className="text-xl font-semibold text-cool-charcoal mb-2">Loading timeline...</h3>
        <p className="text-dusty-slate">Checking which memories to show</p>
      </div>
    );
  }

  if (filteredMemories.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-dusty-slate/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">📝</span>
        </div>
        <h3 className="text-xl font-semibold text-cool-charcoal mb-2">No memories to show</h3>
        <p className="text-dusty-slate">
          {user 
            ? "Create your first memory or add tagged memories to your timeline!"
            : "Sign in to see your memories"
          }
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Hierarchical Timeline: Year → Month → Day */}
      <HierarchicalTimeline 
        memories={filteredMemories}
        selectedDate={selectedDate}
        onDateSelect={setSelectedDate}
      />
      
      {/* Memory Feed */}
      <div className="space-y-6 mt-6">
        {filteredGroupedMemories.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 bg-dusty-slate/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-xl">📅</span>
            </div>
            <h3 className="text-lg font-semibold text-cool-charcoal mb-2">No memories for this date</h3>
            <p className="text-dusty-slate">Try selecting a different date or clear the filter</p>
            <button
              onClick={() => setSelectedDate(null)}
              className="mt-4 px-4 py-2 bg-steel-blue text-white rounded-lg hover:bg-dusty-slate transition-colors"
            >
              Show All Memories
            </button>
          </div>
        ) : (
          filteredGroupedMemories.map((group) => {
            const dateKey = group.date.toDateString();
            const isExpanded = expandedDates.has(dateKey);
            const hasMore = group.memories.length > PREVIEW_COUNT;
            const visibleMemories = isExpanded || !hasMore 
              ? group.memories 
              : group.memories.slice(0, PREVIEW_COUNT);
            const hiddenCount = group.memories.length - PREVIEW_COUNT;

            return (
              <div key={group.date.toISOString()} className="space-y-3">
                <div className="sticky top-4 z-10 pt-2 pb-1">
                  <h2 className="text-sm font-normal text-dusty-slate/70 tracking-wide">
                    {group.date.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </h2>
                </div>
                <div className="space-y-3">
                  {visibleMemories.map((memory) => (
                    <MemoryCard
                      key={memory.id}
                      memory={memory}
                      onDelete={handleDeleteMemory}
                      onEdit={onEditMemory}
                      hideMedia={true}
                      onClick={() => handleMemoryClick(memory)}
                    />
                  ))}
                  {hasMore && (
                    <button
                      onClick={() => toggleDateGroup(dateKey)}
                      className="w-full py-3 text-sm font-normal text-dusty-slate/60 hover:text-dusty-slate transition-colors"
                    >
                      {isExpanded 
                        ? 'Show less' 
                        : `View ${hiddenCount} more ${hiddenCount === 1 ? 'memory' : 'memories'}`
                      }
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
      </div>

      {/* Memory Lightbox */}
      <MemoryLightbox
        isOpen={lightboxMemory !== null}
        memory={lightboxMemory}
        allMemories={allMemoriesForLightbox}
        currentIndex={lightboxIndex}
        onClose={handleLightboxClose}
        onNavigate={handleLightboxNavigate}
      />
    </>
  );
};

export default Timeline;