import React from 'react';
import { Memory } from '../types';
import { ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';

interface DayTimelineProps {
  memories: Memory[];
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
  year: number;
  month: number;
}

const DayTimeline: React.FC<DayTimelineProps> = ({ 
  memories, 
  selectedDate, 
  onDateSelect,
  year,
  month
}) => {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  // Get all days in the selected month that have memories
  const daysWithMemories = React.useMemo(() => {
    const daysMap = new Map<string, { date: Date; memories: Memory[] }>();
    
    memories.forEach(memory => {
      const dateKey = memory.date.toDateString();
      if (!daysMap.has(dateKey)) {
        daysMap.set(dateKey, { date: memory.date, memories: [] });
      }
      daysMap.get(dateKey)!.memories.push(memory);
    });
    
    return Array.from(daysMap.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [memories]);

  const getMemoryIcon = (memoryCount: number) => {
    if (memoryCount === 1) return '📝';
    if (memoryCount <= 3) return '📚';
    return '🗂️';
  };

  const getColorForIndex = (index: number) => {
    const colors = [
      'from-red-400 to-red-500',
      'from-blue-400 to-blue-500', 
      'from-green-400 to-green-500',
      'from-purple-400 to-purple-500',
      'from-orange-400 to-orange-500',
      'from-pink-400 to-pink-500'
    ];
    return colors[index % colors.length];
  };

  const scrollTimeline = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400; // Width of one card plus gap
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const newScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScroll,
        behavior: 'smooth'
      });
    }
  };

  const monthName = new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long' });

  if (daysWithMemories.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">📅</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No memories in {monthName}</h3>
        <p className="text-gray-600">Try selecting a different month</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-8">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {monthName} {year}
        </h3>
        <p className="text-gray-600">
          Scroll through your memory timeline for this month
        </p>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => scrollTimeline('left')}
          className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors shadow-sm"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        
        <div className="text-sm text-gray-500 font-medium">
          {daysWithMemories.length} days with memories
        </div>
        
        <button
          onClick={() => scrollTimeline('right')}
          className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors shadow-sm"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Horizontal Timeline Container */}
      <div className="relative">
        {/* Timeline line - horizontal */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-timeline-blue/30 via-timeline-blue/50 to-timeline-blue/70 rounded-full transform -translate-y-1/2 z-0"></div>

        {/* Scrollable Timeline */}
        <div 
          ref={scrollContainerRef}
          className="flex gap-8 overflow-x-auto scrollbar-hide pb-4 pt-4 px-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {daysWithMemories.map(({ date, memories: dayMemories }, index) => {
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const colorClass = getColorForIndex(index);
            const isAlternate = index % 2 === 1;

            return (
              <div 
                key={date.toDateString()}
                className="relative flex flex-col items-center min-w-[350px]"
              >
                {/* Timeline content - alternating above/below */}
                <div 
                  className={`
                    cursor-pointer transition-all duration-300 group w-full
                    ${isAlternate ? 'order-2 mt-8' : 'mb-8'}
                    ${isSelected ? 'transform scale-105' : 'hover:transform hover:scale-102'}
                  `}
                  onClick={() => onDateSelect(isSelected ? null : date)}
                >
                  {/* Content card */}
                  <div className={`
                    bg-white rounded-2xl shadow-lg border-2 p-6 relative
                    ${isSelected 
                      ? 'border-timeline-blue shadow-xl' 
                      : 'border-pearl-grey group-hover:border-timeline-blue/30 group-hover:shadow-xl'
                    }
                  `}>
                    {/* Arrow pointing to timeline */}
                    <div className={`
                      absolute left-1/2 transform -translate-x-1/2 w-0 h-0
                      ${isAlternate 
                        ? 'top-0 -translate-y-full border-b-8 border-b-white border-x-8 border-x-transparent' 
                        : 'bottom-0 translate-y-full border-t-8 border-t-white border-x-8 border-x-transparent'
                      }
                    `}></div>

                    {/* Date header */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-3xl font-bold text-gray-900">
                          {date.getDate()}
                        </div>
                        <div className="text-sm font-medium text-gray-500">
                          {date.toLocaleDateString('en-US', { 
                            weekday: 'long',
                            month: 'short'
                          })}
                        </div>
                      </div>
                      
                      <div className="text-3xl">
                        {getMemoryIcon(dayMemories.length)}
                      </div>
                    </div>

                    {/* Memory preview */}
                    <div className="space-y-2">
                      <h4 className="font-semibold text-gray-900">
                        {dayMemories.length} {dayMemories.length === 1 ? 'Memory' : 'Memories'}
                      </h4>
                      
                      {/* Show first memory as preview */}
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {dayMemories[0].title || dayMemories[0].content.substring(0, 80)}
                        {dayMemories[0].content.length > 80 ? '...' : ''}
                      </p>
                      
                      {/* Memory types */}
                      <div className="flex items-center gap-2 mt-3">
                        {dayMemories.slice(0, 3).map((memory, memIndex) => (
                          <div 
                            key={memIndex}
                            className="text-lg"
                            title={memory.mood}
                          >
                            {memory.mood}
                          </div>
                        ))}
                        {dayMemories.length > 3 && (
                          <span className="text-xs text-gray-500 font-medium">
                            +{dayMemories.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute -top-2 -right-2">
                        <div className="w-6 h-6 bg-timeline-blue rounded-full flex items-center justify-center">
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timeline dot */}
                <div className={`z-10 ${isAlternate ? 'order-1' : ''}`}>
                  <div className={`
                    w-8 h-8 rounded-full border-4 border-white shadow-lg
                    bg-gradient-to-br ${colorClass}
                    ${isSelected ? 'scale-125 shadow-xl' : 'group-hover:scale-110'}
                    transition-all duration-300
                  `}>
                    <div className="w-full h-full rounded-full bg-white bg-opacity-30"></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected date info */}
      {selectedDate && (
        <div className="mt-8 p-6 bg-gradient-to-r from-timeline-blue/10 to-timeline-blue/20 rounded-xl border border-timeline-blue/30">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-gray-900 font-semibold text-lg">
                {selectedDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
              <div className="text-timeline-blue mt-1">
                {memories.filter(m => m.date.toDateString() === selectedDate.toDateString()).length} memories selected
              </div>
            </div>
            <button
              onClick={() => onDateSelect(null)}
              className="px-6 py-3 bg-white text-timeline-blue font-medium rounded-xl hover:bg-timeline-blue/10 transition-colors shadow-sm"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Scroll indicator dots */}
      <div className="flex justify-center mt-6 gap-2">
        {Array.from({ length: Math.ceil(daysWithMemories.length / 3) }).map((_, index) => (
          <div
            key={index}
            className="w-2 h-2 rounded-full bg-gray-300"
          />
        ))}
      </div>
    </div>
  );
};

export default DayTimeline;