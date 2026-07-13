import React from 'react';
import { Memory } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DateTimelineProps {
  memories: Memory[];
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
}

const DateTimeline: React.FC<DateTimelineProps> = ({ 
  memories, 
  selectedDate, 
  onDateSelect 
}) => {
  // Get unique dates that have memories, sorted chronologically
  const datesWithMemories = React.useMemo(() => {
    const dateMap = new Map<string, Date>();
    
    memories.forEach(memory => {
      const dateKey = memory.date.toDateString();
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, memory.date);
      }
    });
    
    return Array.from(dateMap.values())
      .sort((a, b) => a.getTime() - b.getTime());
  }, [memories]);

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const itemsPerView = 7; // Show 7 dates at a time for better spacing
  
  const visibleDates = datesWithMemories.slice(currentIndex, currentIndex + itemsPerView);
  
  const canGoLeft = currentIndex > 0;
  const canGoRight = currentIndex + itemsPerView < datesWithMemories.length;

  const navigateTimeline = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && canGoLeft) {
      setCurrentIndex(prev => Math.max(0, prev - 1));
    } else if (direction === 'next' && canGoRight) {
      setCurrentIndex(prev => Math.min(datesWithMemories.length - itemsPerView, prev + 1));
    }
  };

  const handleDateClick = (date: Date) => {
    const dateKey = date.toDateString();
    onDateSelect(selectedDate?.toDateString() === dateKey ? null : date);
  };

  if (datesWithMemories.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-semibold text-gray-900">
          Memory Timeline
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTimeline('prev')}
            disabled={!canGoLeft}
            className={`p-2 rounded-lg transition-colors ${
              canGoLeft 
                ? 'hover:bg-gray-100 text-gray-600' 
                : 'text-gray-300 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigateTimeline('next')}
            disabled={!canGoRight}
            className={`p-2 rounded-lg transition-colors ${
              canGoRight 
                ? 'hover:bg-gray-100 text-gray-600' 
                : 'text-gray-300 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative">
        {/* Clean timeline line */}
        <div className="absolute top-12 left-0 right-0 h-0.5 bg-gray-200"></div>
        
        {/* Timeline items */}
        <div className="flex justify-between items-start relative">
          {visibleDates.map((date, index) => {
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const isAlternate = index % 2 === 1;

            return (
              <div 
                key={date.toDateString()} 
                className="flex flex-col items-center group cursor-pointer"
                onClick={() => handleDateClick(date)}
              >
                {/* Date content positioned above or below the line */}
                <div className={`text-center mb-4 transition-all duration-200 ${
                  isAlternate ? 'order-2 mt-8 mb-0' : ''
                } ${isSelected ? 'transform scale-105' : 'group-hover:transform group-hover:scale-105'}`}>
                  <div className={`text-2xl font-bold mb-1 transition-colors ${
                    isSelected 
                      ? 'text-orange-600' 
                      : 'text-gray-400 group-hover:text-gray-600'
                  }`}>
                    {date.getDate()}
                  </div>
                  <div className={`text-sm font-medium transition-colors ${
                    isSelected ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'
                  }`}>
                    {date.toLocaleDateString('en-US', {
                      month: 'short'
                    })}
                  </div>
                  <div className={`text-xs transition-colors ${
                    isSelected ? 'text-gray-600' : 'text-gray-400 group-hover:text-gray-500'
                  }`}>
                    {date.getFullYear()}
                  </div>
                </div>

                {/* Timeline dot */}
                <div className={`relative ${isAlternate ? 'order-1' : ''}`}>
                  <div
                    className={`w-6 h-6 rounded-full border-4 bg-white transition-all duration-200 ${
                      isSelected 
                        ? 'border-orange-500 shadow-lg' 
                        : 'border-gray-300 group-hover:border-gray-400 group-hover:shadow-md'
                    }`}
                  >
                    {/* Inner dot for selected state */}
                    {isSelected && (
                      <div className="w-full h-full rounded-full bg-orange-500 scale-50"></div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="mt-8 p-4 bg-orange-50 rounded-xl border border-orange-100">
          <div className="flex items-center justify-between">
            <span className="text-gray-700 font-medium">
              Viewing memories from {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
            <button
              onClick={() => onDateSelect(null)}
              className="px-4 py-2 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-100 rounded-lg transition-colors"
            >
              Show All
            </button>
          </div>
        </div>
      )}

      {datesWithMemories.length > itemsPerView && (
        <div className="flex justify-center mt-6">
          <div className="flex items-center gap-2">
            {Array.from({ length: Math.ceil(datesWithMemories.length / itemsPerView) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index * itemsPerView)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  Math.floor(currentIndex / itemsPerView) === index
                    ? 'bg-orange-500'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DateTimeline;