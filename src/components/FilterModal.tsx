import React, { useState } from 'react';
import { FilterOptions } from '../types';
import { X, Calendar, User, Lock, Globe, Search, Users } from 'lucide-react';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFilters: FilterOptions;
  onApplyFilters: (filters: FilterOptions) => void;
}

const FilterModal: React.FC<FilterModalProps> = ({ 
  isOpen, 
  onClose, 
  currentFilters, 
  onApplyFilters 
}) => {
  const [tempFilters, setTempFilters] = useState<FilterOptions>(currentFilters);

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);
  const handleApply = () => {
    onApplyFilters(tempFilters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: FilterOptions = { privacy: 'all' };
    setTempFilters(clearedFilters);
    onApplyFilters(clearedFilters);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">Filter Memories</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Privacy Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Privacy
            </label>
            <div className="space-y-2">
              {[
                { value: 'all', label: 'All', icon: Search },
                { value: 'public', label: 'Public', icon: Globe },
                { value: 'friends', label: 'Friends Only', icon: Users },
                { value: 'private', label: 'Private', icon: Lock }
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTempFilters(prev => ({ ...prev, privacy: value as any }))}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl border ${
                    tempFilters.privacy === value
                      ? 'bg-orange-50 border-orange-200 text-orange-600'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mood Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Mood
            </label>
            <div className="flex flex-wrap gap-2">
              {['😊', '😢', '😍', '😎', '🤔', '😴', '🎉', '😌', '🌅', '📚'].map((mood) => (
                <button
                  key={mood}
                  onClick={() => setTempFilters(prev => ({ 
                    ...prev, 
                    mood: prev.mood === mood ? undefined : mood 
                  }))}
                  className={`text-xl p-3 rounded-full border ${
                    tempFilters.mood === mood
                      ? 'bg-orange-50 border-orange-200'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Calendar className="inline w-4 h-4 mr-1" />
              Date Range
            </label>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  value={tempFilters.dateRange?.start?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setTempFilters(prev => ({
                    ...prev,
                    dateRange: {
                      start: new Date(e.target.value),
                      end: prev.dateRange?.end || new Date()
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  value={tempFilters.dateRange?.end?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setTempFilters(prev => ({
                    ...prev,
                    dateRange: {
                      start: prev.dateRange?.start || new Date(),
                      end: new Date(e.target.value)
                    }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-6 border-t border-gray-100">
          <button
            onClick={handleClear}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Clear Filters
          </button>
          <button
            onClick={handleApply}
            className="flex-1 bg-orange-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-orange-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;