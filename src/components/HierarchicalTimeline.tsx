import React from 'react';
import { Memory } from '../types';
import YearSelector from './YearSelector';
import MonthSelector from './MonthSelector';
import DayTimeline from './DayTimeline';
import { ArrowLeft } from 'lucide-react';

interface HierarchicalTimelineProps {
  memories: Memory[];
  selectedDate: Date | null;
  onDateSelect: (date: Date | null) => void;
}

const HierarchicalTimeline: React.FC<HierarchicalTimelineProps> = ({ 
  memories, 
  selectedDate, 
  onDateSelect 
}) => {
  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = React.useState<number | null>(null);

  // Get available years from memories
  const availableYears = React.useMemo(() => {
    const years = new Set<number>();
    memories.forEach(memory => {
      years.add(memory.date.getFullYear());
    });
    return Array.from(years).sort((a, b) => b - a); // Most recent first
  }, [memories]);
  
  // Set initial year to current year (2025)
  React.useEffect(() => {
    const currentYear = new Date().getFullYear();
    if (selectedYear !== currentYear) {
      setSelectedYear(currentYear);
    }
  }, []); // Only run on mount

  // Get available months for selected year
  const availableMonths = React.useMemo(() => {
    const months = new Set<number>();
    memories.forEach(memory => {
      if (memory.date.getFullYear() === selectedYear) {
        months.add(memory.date.getMonth() + 1);
      }
    });
    return Array.from(months).sort((a, b) => a - b);
  }, [memories, selectedYear]);

  // Filter memories for selected year and month
  const filteredMemories = React.useMemo(() => {
    return memories.filter(memory => {
      const memoryYear = memory.date.getFullYear();
      const memoryMonth = memory.date.getMonth() + 1;
      
      if (memoryYear !== selectedYear) return false;
      if (selectedMonth && memoryMonth !== selectedMonth) return false;
      
      return true;
    });
  }, [memories, selectedYear, selectedMonth]);

  // Reset selections when year changes
  React.useEffect(() => {
    setSelectedMonth(null);
    onDateSelect(null);
  }, [selectedYear, onDateSelect]);

  // Reset date selection when month changes
  React.useEffect(() => {
    onDateSelect(null);
  }, [selectedMonth, onDateSelect]);

  if (memories.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-timeline-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">📝</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No memories yet</h3>
        <p className="text-gray-600">Start capturing your moments to see them here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step 1: Year Selection */}
      <div className="bg-gradient-to-r from-timeline-blue/10 to-timeline-blue/20 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Memory Timeline
            </h2>
            <p className="text-gray-600">
              Select a year to explore your memories
            </p>
          </div>
          
          <YearSelector
            selectedYear={selectedYear}
            onYearSelect={setSelectedYear}
            availableYears={availableYears}
          />
        </div>
      </div>

      {/* Step 2: Month Selection */}
      {availableMonths.length > 0 && (
        <MonthSelector
          selectedMonth={selectedMonth || 0}
          onMonthSelect={setSelectedMonth}
          availableMonths={availableMonths}
          year={selectedYear}
        />
      )}

      {/* Step 3: Day Timeline */}
      {selectedMonth && (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedMonth(null)}
            className="flex items-center gap-2 text-timeline-blue hover:text-steel-blue font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to months
          </button>
          
          <DayTimeline
            memories={filteredMemories}
            selectedDate={selectedDate}
            onDateSelect={onDateSelect}
            year={selectedYear}
            month={selectedMonth}
          />
        </div>
      )}

      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className={`w-3 h-3 rounded-full ${selectedYear ? 'bg-timeline-blue' : 'bg-dusty-slate/30'}`} />
        <div className={`w-3 h-3 rounded-full ${selectedMonth ? 'bg-timeline-blue' : 'bg-dusty-slate/30'}`} />
        <div className={`w-3 h-3 rounded-full ${selectedDate ? 'bg-timeline-blue' : 'bg-dusty-slate/30'}`} />
      </div>
    </div>
  );
};

export default HierarchicalTimeline;