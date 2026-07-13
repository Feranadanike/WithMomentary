import React from 'react';

interface MonthSelectorProps {
  selectedMonth: number;
  onMonthSelect: (month: number) => void;
  availableMonths: number[];
  year: number;
}

const months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const MonthSelector: React.FC<MonthSelectorProps> = ({ 
  selectedMonth, 
  onMonthSelect, 
  availableMonths,
  year 
}) => {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Select Month - {year}
      </h3>
      
      <div className="grid grid-cols-4 gap-3">
        {months.map((month, index) => {
          const monthNumber = index + 1;
          const hasMemories = availableMonths.includes(monthNumber);
          const isSelected = selectedMonth === monthNumber;
          
          return (
            <button
              key={month}
              onClick={() => hasMemories && onMonthSelect(monthNumber)}
              disabled={!hasMemories}
              className={`
                relative p-4 rounded-lg text-center font-medium transition-all duration-200
                ${isSelected 
                  ? 'bg-timeline-blue text-white shadow-lg transform scale-105' 
                  : hasMemories
                    ? 'bg-pearl-grey text-cool-charcoal hover:bg-timeline-blue/10 hover:text-timeline-blue hover:shadow-md'
                    : 'bg-pearl-grey text-dusty-slate cursor-not-allowed'
                }
              `}
            >
              <div className="text-sm">{month}</div>
              {hasMemories && (
                <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
                  isSelected ? 'bg-timeline-blue/30' : 'bg-timeline-blue'
                }`} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MonthSelector;