import React from 'react';
import { ChevronDown } from 'lucide-react';

interface YearSelectorProps {
  selectedYear: number;
  onYearSelect: (year: number) => void;
  availableYears: number[];
}

const YearSelector: React.FC<YearSelectorProps> = ({ 
  selectedYear, 
  onYearSelect, 
  availableYears 
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  
  // Always include current year even if no memories exist
  const currentYear = new Date().getFullYear();
  const allYears = React.useMemo(() => {
    const years = new Set([...availableYears, currentYear]);
    return Array.from(years).sort((a, b) => b - a); // Most recent first
  }, [availableYears, currentYear]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-6 py-3 bg-white border border-pearl-grey rounded-xl hover:border-timeline-blue transition-colors font-medium text-cool-charcoal"
      >
        <span>{selectedYear}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-white border border-pearl-grey rounded-xl shadow-lg z-10 min-w-full">
          <div className="py-2 max-h-48 overflow-y-auto">
            {allYears.map(year => {
              const hasMemories = availableYears.includes(year);
              return (
              <button
                key={year}
                onClick={() => {
                  onYearSelect(year);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-2 text-left hover:bg-timeline-blue/10 transition-colors flex items-center justify-between ${
                  year === selectedYear 
                    ? 'bg-timeline-blue/10 text-timeline-blue font-medium' 
                    : hasMemories 
                      ? 'text-cool-charcoal' 
                      : 'text-dusty-slate'
                }`}
              >
                <span>{year}</span>
                {year === currentYear && (
                  <span className="text-xs bg-sage-green text-white px-2 py-1 rounded-full">
                    Current
                  </span>
                )}
                {!hasMemories && year !== currentYear && (
                  <span className="text-xs text-dusty-slate">
                    No memories
                  </span>
                )}
              </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default YearSelector;