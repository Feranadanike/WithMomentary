export interface Memory {
  id: string;
  userId?: string; // Associate memories with users
  type: 'text' | 'image' | 'audio';
  content: string;
  date: Date; // The actual date when the memory happened (can be backdated)
  createdAt?: Date; // When the memory was posted (for Feed 48-hour rule)
  title?: string;
  mood?: string;
  tags?: string[];
  friends?: string[];
  taggedUsers?: string[]; // Array of usernames that are tagged
  isTaggedMemory?: boolean; // True if this memory was created by someone else but user is tagged
  originalAuthor?: string; // Username of the original author for tagged memories
  privacy: 'private' | 'friends';
  imageUrl?: string;
  audioUrl?: string;
  location?: string;
}

export interface User {
  id: string;
  name: string;
  username?: string;
  avatar?: string;
  bio?: string;
}

export interface AppNotification {
  id: string;
  type: 'like' | 'comment' | 'friend_request' | 'friend_accepted' | 'memory_shared';
  fromUserId: string;
  toUserId: string;
  memoryId?: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  read: boolean;
  type: 'text' | 'image' | 'memory_share';
  memoryId?: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: Message;
  lastActivity: Date;
  unreadCount: number;
}

export interface Friend {
  id: string;
  userId: string;
  friendId: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
  name?: string;
  username?: string;
  avatar?: string;
}
export interface FilterOptions {
  dateRange?: {
    start: Date;
    end: Date;
  };
  mood?: string;
  privacy?: 'private' | 'public' | 'friends' | 'all';
  searchTerm?: string;
}