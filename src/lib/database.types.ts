export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          username: string | null;
          avatar: string | null;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          username?: string | null;
          avatar?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          username?: string | null;
          avatar?: string | null;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      memories: {
        Row: {
          id: string;
          user_id: string;
          type: 'text' | 'image' | 'video';
          title: string | null;
          content: string;
          mood: string;
          tags: string[];
          friends: string[];
          location: string | null;
          privacy: 'private' | 'public';
          image_url: string | null;
          video_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: 'text' | 'image' | 'video';
          title?: string | null;
          content: string;
          mood?: string;
          tags?: string[];
          friends?: string[];
          location?: string | null;
          privacy?: 'private' | 'public';
          image_url?: string | null;
          video_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: 'text' | 'image' | 'video';
          title?: string | null;
          content?: string;
          mood?: string;
          tags?: string[];
          friends?: string[];
          location?: string | null;
          privacy?: 'private' | 'public';
          image_url?: string | null;
          video_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      memory_tags: {
        Row: {
          id: string;
          memory_id: string;
          tagged_user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          memory_id: string;
          tagged_user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          memory_id?: string;
          tagged_user_id?: string;
          created_at?: string;
        };
      };
      friends: {
        Row: {
          id: string;
          user_id: string;
          friend_id: string;
          status: 'pending' | 'accepted' | 'blocked';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          friend_id: string;
          status?: 'pending' | 'accepted' | 'blocked';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          friend_id?: string;
          status?: 'pending' | 'accepted' | 'blocked';
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          type: 'like' | 'comment' | 'friend_request' | 'friend_accepted' | 'memory_shared';
          from_user_id: string;
          to_user_id: string;
          memory_id: string | null;
          message: string;
          read: boolean;
          action_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          type: 'like' | 'comment' | 'friend_request' | 'friend_accepted' | 'memory_shared';
          from_user_id: string;
          to_user_id: string;
          memory_id?: string | null;
          message: string;
          read?: boolean;
          action_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          type?: 'like' | 'comment' | 'friend_request' | 'friend_accepted' | 'memory_shared';
          from_user_id?: string;
          to_user_id?: string;
          memory_id?: string | null;
          message?: string;
          read?: boolean;
          action_url?: string | null;
          created_at?: string;
        };
      };
      conversations: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      conversation_participants: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          user_id?: string;
          joined_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          type: 'text' | 'image' | 'memory_share';
          memory_id: string | null;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          type?: 'text' | 'image' | 'memory_share';
          memory_id?: string | null;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          content?: string;
          type?: 'text' | 'image' | 'memory_share';
          memory_id?: string | null;
          read?: boolean;
          created_at?: string;
        };
      };
      memory_likes: {
        Row: {
          id: string;
          memory_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          memory_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          memory_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      memory_comments: {
        Row: {
          id: string;
          memory_id: string;
          user_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          memory_id: string;
          user_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          memory_id?: string;
          user_id?: string;
          content?: string;
          created_at?: string;
        };
      };
    };
  };
}