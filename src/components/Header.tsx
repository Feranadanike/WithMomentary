import React from 'react';
import { Search, Filter, User } from 'lucide-react';

interface HeaderProps {
  onSearchChange: (search: string) => void;
  onFilterClick: () => void;
  searchTerm: string;
}

const Header: React.FC<HeaderProps> = ({ onSearchChange, onFilterClick, searchTerm }) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
              Momentary
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search memories..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            onClick={onFilterClick}
            className="p-2 bg-gray-50 border border-gray-200 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Filter className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;