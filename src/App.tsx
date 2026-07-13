import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { useMemories } from './hooks/useMemories';
import { useAuth } from './contexts/AuthContext';
import { FeedCleanupService } from './services/feedCleanupService';
import ErrorBoundary from './components/ErrorBoundary';
import AppBackground from './components/AppBackground/AppBackground';
import FeedHeader from './components/FeedHeader';
import Timeline from './components/Timeline';
import SocialFeed from './components/SocialFeed';
import AddMemoryModal from './components/AddMemoryModal';
import FilterModal from './components/FilterModal';
import FloatingActionButton from './components/FloatingActionButton';
import WelcomeScreen from './components/WelcomeScreen';
import AuthModal from './components/auth/AuthModal';
import OnboardingModal, { hasCompletedOnboarding, setOnboardingComplete } from './components/OnboardingModal';
import { Memory } from './types';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const { memories, loading, error, filters, addMemory, deleteMemory, updateMemory, removeTaggedMemory, updateFilters } = useMemories();
  const [activeTab, setActiveTab] = useState<'feed' | 'timeline'>('feed');
  const [isAddMemoryModalOpen, setIsAddMemoryModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [dateFilter, setDateFilter] = useState<{ startDate: string | null; endDate: string | null }>({
    startDate: null,
    endDate: null,
  });

  // Update welcome screen visibility when user changes
  React.useEffect(() => {
    // Show welcome screen if no user is logged in
    if (!user) {
      setShowWelcome(true);
      setShowAuthModal(false);
    } else {
      setShowWelcome(false);
      setShowAuthModal(false);
    }
  }, [user]);

  // Initialize welcome screen state based on user
  React.useEffect(() => {
    setShowWelcome(!user);
  }, []); // Only run on mount

  // Initialize feed cleanup service when user is logged in
  React.useEffect(() => {
    if (user) {
      console.log('🧹 Initializing feed cleanup service for user:', user.id);
      FeedCleanupService.scheduleCleanup();
    }
  }, [user]);

  // Show onboarding when user is logged in, has no memories, and hasn't completed onboarding
  React.useEffect(() => {
    if (user && !loading && memories.length === 0 && !hasCompletedOnboarding(user.id)) {
      setShowOnboarding(true);
    } else {
      setShowOnboarding(false);
    }
  }, [user, loading, memories.length]);

  const handleGetStarted = () => {
    setShowWelcome(false);
    setShowAuthModal(true);
  };

  const handleAddMemory = async (memory: Omit<Memory, 'id'>) => {
    const wasEmpty = memories.length === 0;
    try {
      await addMemory(memory);
      if (wasEmpty && user) {
        setOnboardingComplete(user.id);
        setShowOnboarding(false);
      }
    } catch (error) {
      console.error('Failed to add memory:', error);
      throw error;
    }
  };

  const handleOnboardingClose = () => {
    if (user) setOnboardingComplete(user.id);
    setShowOnboarding(false);
  };

  const handleOnboardingAddFirst = () => {
    setShowOnboarding(false);
    setIsAddMemoryModalOpen(true);
  };

  const handleSearchChange = (search: string) => {
    setSearchTerm(search);
    updateFilters({ searchTerm: search });
  };

  const handleApplyFilters = (newFilters: any) => {
    updateFilters(newFilters);
  };

  const handleDateFilterChange = (startDate: string | null, endDate: string | null) => {
    setDateFilter({ startDate, endDate });
  };

  // Filter memories by date range
  const filteredMemoriesByDate = React.useMemo(() => {
    if (!dateFilter.startDate && !dateFilter.endDate) {
      return memories;
    }

    return memories.filter((memory) => {
      const memoryDate = new Date(memory.date);
      const start = dateFilter.startDate ? new Date(dateFilter.startDate) : null;
      const end = dateFilter.endDate ? new Date(dateFilter.endDate) : null;

      if (start && end) {
        return memoryDate >= start && memoryDate <= end;
      } else if (start) {
        return memoryDate >= start;
      } else if (end) {
        return memoryDate <= end;
      }

      return true;
    });
  }, [memories, dateFilter]);

  if (showWelcome) {
    return (
      <>
        <AppBackground />
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <WelcomeScreen onGetStarted={handleGetStarted} />
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <AppBackground />
        <div className="relative min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-white/30 border-t-white dark:border-gray-500/30 dark:border-t-white mx-auto mb-4"></div>
            <p className="text-cool-charcoal dark:text-gray-200">Loading your memories...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <AppBackground />
        <div className="relative min-h-screen flex items-center justify-center p-4">
          <div className="rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-white/20 dark:border-gray-600 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl">
            <div className="w-16 h-16 bg-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-400/30">
              <span className="text-2xl">⚠️</span>
            </div>
            <h2 className="text-xl font-semibold text-cool-charcoal dark:text-gray-100 mb-2">Something went wrong</h2>
            <p className="text-cool-charcoal/80 dark:text-gray-300 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-steel-blue text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </>
    );
  }

  // Onboarding: full-screen takeover when user is logged in, has no memories, and hasn't completed onboarding
  if (showOnboarding) {
    return (
      <>
        <AppBackground />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <OnboardingModal
            isOpen
            onClose={handleOnboardingClose}
            onAddFirstMemory={handleOnboardingAddFirst}
          />
        </div>
      </>
    );
  }

  return (
    <div className="relative min-h-screen">
      <AppBackground />
      <div className="relative z-0">
      <ErrorBoundary>
        <FeedHeader
          onSearchChange={handleSearchChange}
          searchTerm={searchTerm}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDateFilterChange={handleDateFilterChange}
          dateFilter={dateFilter}
        />
      </ErrorBoundary>

      <main className="pb-20">
        <ErrorBoundary>
          {activeTab === 'timeline' ? (
            <Timeline 
              memories={filteredMemoriesByDate} 
              onDeleteMemory={deleteMemory}
              onEditMemory={updateMemory}
              onRemoveTaggedMemory={removeTaggedMemory}
            />
          ) : (
            <SocialFeed
              memories={filteredMemoriesByDate}
              onDeleteMemory={deleteMemory}
              onEditMemory={updateMemory}
            />
          )}
        </ErrorBoundary>
      </main>

      <ErrorBoundary>
        <FloatingActionButton onClick={() => setIsAddMemoryModalOpen(true)} />
      </ErrorBoundary>

      <ErrorBoundary>
        <AddMemoryModal
          isOpen={isAddMemoryModalOpen}
          onClose={() => setIsAddMemoryModalOpen(false)}
          onAddMemory={handleAddMemory}
        />
      </ErrorBoundary>

      <ErrorBoundary>
        <FilterModal
          isOpen={isFilterModalOpen}
          onClose={() => setIsFilterModalOpen(false)}
          currentFilters={filters}
          onApplyFilters={handleApplyFilters}
        />
      </ErrorBoundary>

      <ErrorBoundary>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </ErrorBoundary>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;