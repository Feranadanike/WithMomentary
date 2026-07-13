import React from 'react';
import { Search, Bell, MessageCircle, Users, Home, Calendar, LogIn, AlertCircle, UserPlus, ChevronDown, Share2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ErrorBoundary from './ErrorBoundary';
import UserMenu from './auth/UserMenu';
import AuthModal from './auth/AuthModal';
import NotificationDropdown from './NotificationDropdown';
import SupabaseConnectionGuide from './SupabaseConnectionGuide';
import FriendRequestsModal from './FriendRequestsModal';

interface FeedHeaderProps {
  onSearchChange: (search: string) => void;
  searchTerm: string;
  activeTab: 'feed' | 'timeline';
  onTabChange: (tab: 'feed' | 'timeline') => void;
  onDateFilterChange?: (startDate: string | null, endDate: string | null) => void;
  dateFilter?: { startDate: string | null; endDate: string | null };
}

const FeedHeader: React.FC<FeedHeaderProps> = ({ 
  onSearchChange, 
  searchTerm, 
  activeTab, 
  onTabChange,
  onDateFilterChange,
  dateFilter
}) => {
  const { user } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = React.useState(false);
  const [isFriendRequestsModalOpen, setIsFriendRequestsModalOpen] = React.useState(false);
  const [isSupabaseGuideOpen, setIsSupabaseGuideOpen] = React.useState(false);
  const [showDateFilter, setShowDateFilter] = React.useState(false);
  
  // Check if Supabase is configured
  const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;

  // Debug logging
  React.useEffect(() => {
    console.log('Supabase configured:', isSupabaseConfigured);
    console.log('User:', user ? 'Logged in' : 'Not logged in');
  }, [isSupabaseConfigured, user]);

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-white/20 shadow-lg"
        style={{ background: 'rgba(78, 0, 105, 0.4)', backdropFilter: 'blur(16px)' }}
      >
      <div className="max-w-6xl mx-auto px-2 sm:px-4 py-3 sm:py-5 header-mobile">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-medium transform hover:scale-105 transition-transform border border-white/20" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <span className="text-white font-bold text-base">M</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white header-title">
              Momentary
            </h1>
          </div>
          
          {user ? (
            <div className="flex items-center gap-4">
              <NotificationDropdown />
              <ErrorBoundary fallback={
                <div className="text-sm text-red-200 bg-red-500/20 px-3 py-2 rounded-lg">
                  Menu Error
                </div>
              }>
              <UserMenu />
              </ErrorBoundary>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 border border-white/30 font-medium shadow-lg transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
              {!isSupabaseConfigured && (
                <button
                  onClick={() => setIsSupabaseGuideOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/30 hover:bg-red-500/40 text-red-100 rounded-full transition-colors border border-red-400/30"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Connect Supabase</span>
                </button>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          {/* Navigation Tabs */}
          <div className="flex items-center rounded-full p-1.5 border border-white/20" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <button
              onClick={() => onTabChange('feed')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all ${
                activeTab === 'feed'
                  ? 'bg-white/25 text-white shadow-md border border-white/30'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Feed</span>
            </button>
            <button
              onClick={() => onTabChange('timeline')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-medium transition-all ${
                activeTab === 'timeline'
                  ? 'bg-white/25 text-white shadow-md border border-white/30'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Timeline</span>
            </button>
          </div>
          
          {/* Search */}
          <div className="flex-1 relative max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-4 h-4" />
            <input
              type="text"
              placeholder="Search memories and friends..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-full focus:outline-none focus:ring-2 focus:ring-white/30 border border-white/20 transition-all text-white placeholder-white/50 shadow-sm"
              style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}
            />
          </div>

          {/* Date Filter */}
          {onDateFilterChange && (
            <div className="relative">
              <button
                onClick={() => setShowDateFilter(!showDateFilter)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 transition-all ${
                  dateFilter?.startDate || dateFilter?.endDate
                    ? 'bg-white/25 text-white'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {dateFilter?.startDate || dateFilter?.endDate ? 'Filtered' : 'Filter by Date'}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showDateFilter ? 'rotate-180' : ''}`} />
              </button>

              {showDateFilter && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowDateFilter(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 rounded-xl shadow-xl z-20 p-4 min-w-[320px] border border-white/20" style={{ background: 'rgba(78, 0, 105, 0.95)', backdropFilter: 'blur(16px)' }}>
                    <h3 className="text-sm font-semibold text-white mb-3">Filter by Date Range</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-white/80 mb-1">From</label>
                        <input
                          type="date"
                          value={dateFilter?.startDate || ''}
                          onChange={(e) => onDateFilterChange(e.target.value || null, dateFilter?.endDate || null)}
                          className="w-full px-3 py-2 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/40 text-sm bg-white/10 text-white"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-white/80 mb-1">To</label>
                        <input
                          type="date"
                          value={dateFilter?.endDate || ''}
                          onChange={(e) => onDateFilterChange(dateFilter?.startDate || null, e.target.value || null)}
                          className="w-full px-3 py-2 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/40 text-sm bg-white/10 text-white"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => {
                          onDateFilterChange(null, null);
                          setShowDateFilter(false);
                        }}
                        className="flex-1 px-3 py-2 text-sm bg-white/10 text-white rounded-lg hover:bg-white/20 border border-white/20 transition-colors"
                      >
                        Clear
                      </button>
                      <button
                        onClick={() => setShowDateFilter(false)}
                        className="flex-1 px-3 py-2 text-sm bg-white/25 text-white rounded-lg hover:bg-white/35 border border-white/30 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      </header>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      
      
      <FriendRequestsModal
        isOpen={isFriendRequestsModalOpen}
        onClose={() => setIsFriendRequestsModalOpen(false)}
      />
      
      <SupabaseConnectionGuide
        isOpen={isSupabaseGuideOpen}
        onClose={() => setIsSupabaseGuideOpen(false)}
      />
      
    </>
  );
};

export default FeedHeader;