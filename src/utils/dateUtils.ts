export const formatDate = (date: Date | string): string => {
  // Handle both Date objects and ISO string dates
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Safety check for invalid dates
  if (!dateObj || typeof dateObj.getTime !== 'function' || isNaN(dateObj.getTime())) {
    console.error('Invalid date passed to formatDate:', date);
    return 'Invalid date';
  }
  
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  const diffInDays = diffInHours / 24;

  if (diffInHours < 1) {
    return 'Just now';
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)} hours ago`;
  } else if (diffInDays < 7) {
    return `${Math.floor(diffInDays)} days ago`;
  } else {
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
};

export const formatFullDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (!dateObj || typeof dateObj.getTime !== 'function' || isNaN(dateObj.getTime())) {
    return 'Invalid date';
  }
  
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const groupMemoriesByDate = (memories: any[]) => {
  const grouped = memories.reduce((acc, memory) => {
    // Handle both Date objects and string dates
    let dateObj: Date;
    if (!memory.date) {
      return acc; // Skip memories without dates
    }
    
    if (typeof memory.date === 'string') {
      dateObj = new Date(memory.date);
    } else if (memory.date instanceof Date) {
      dateObj = memory.date;
    } else {
      console.warn('Invalid date format in memory:', memory.date);
      return acc; // Skip invalid dates
    }
    
    // Validate the date
    if (isNaN(dateObj.getTime())) {
      console.warn('Invalid date value in memory:', memory.date);
      return acc;
    }
    
    const dateKey = dateObj.toDateString();
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(memory);
    return acc;
  }, {});

  return Object.entries(grouped).map(([date, memories]) => ({
    date: new Date(date),
    memories: memories as any[]
  }));
};

// Check if a memory should be hidden from feed (after 48 hours)
export const shouldHideFromFeed = (memoryDate: Date | string | undefined | null): boolean => {
  // Handle undefined, null, or invalid dates
  if (!memoryDate) {
    return false; // Don't hide if no date provided
  }
  
  // Convert string to Date if needed
  const dateObj = typeof memoryDate === 'string' ? new Date(memoryDate) : memoryDate;
  
  // Validate the date object
  if (!dateObj || typeof dateObj.getTime !== 'function' || isNaN(dateObj.getTime())) {
    console.warn('Invalid date passed to shouldHideFromFeed:', memoryDate);
    return false; // Don't hide if date is invalid
  }
  
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);
  
  // Hide from feed after 48 hours
  return diffInHours > 48;
};

// Get time remaining until memory expires from feed
export const getTimeUntilFeedExpiry = (memoryDate: Date | string | undefined | null): string => {
  // Handle undefined, null, or invalid dates
  if (!memoryDate) {
    return 'Unknown';
  }
  
  // Convert string to Date if needed
  const dateObj = typeof memoryDate === 'string' ? new Date(memoryDate) : memoryDate;
  
  // Validate the date object
  if (!dateObj || typeof dateObj.getTime !== 'function' || isNaN(dateObj.getTime())) {
    console.warn('Invalid date passed to getTimeUntilFeedExpiry:', memoryDate);
    return 'Unknown';
  }
  
  const now = new Date();
  const expiryTime = new Date(dateObj.getTime() + (48 * 60 * 60 * 1000)); // 48 hours later
  const diffInMs = expiryTime.getTime() - now.getTime();
  
  if (diffInMs <= 0) {
    return 'Expired';
  }
  
  const diffInHours = diffInMs / (1000 * 60 * 60);
  
  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    return `${diffInMinutes}m left`;
  } else {
    return `${Math.floor(diffInHours)}h left`;
  }
};