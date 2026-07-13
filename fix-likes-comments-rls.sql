-- Fix Likes and Comments RLS Policies
-- This script sets up Row Level Security for memory_likes and memory_comments tables

-- Enable RLS on memory_likes table
ALTER TABLE memory_likes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view likes on memories they can see" ON memory_likes;
DROP POLICY IF EXISTS "Users can add likes" ON memory_likes;
DROP POLICY IF EXISTS "Users can remove their own likes" ON memory_likes;

-- Create policies for memory_likes
CREATE POLICY "Users can view likes on memories they can see" ON memory_likes
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_likes.memory_id
      AND (
        memories.user_id = auth.uid() OR
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
             OR (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can add likes" ON memory_likes
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_likes.memory_id
      AND (
        memories.user_id = auth.uid() OR
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
             OR (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can remove their own likes" ON memory_likes
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Enable RLS on memory_comments table
ALTER TABLE memory_comments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view comments on memories they can see" ON memory_comments;
DROP POLICY IF EXISTS "Users can add comments" ON memory_comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON memory_comments;

-- Create policies for memory_comments
CREATE POLICY "Users can view comments on memories they can see" ON memory_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_comments.memory_id
      AND (
        memories.user_id = auth.uid() OR
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
             OR (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can add comments" ON memory_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_comments.memory_id
      AND (
        memories.user_id = auth.uid() OR
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
             OR (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can delete their own comments" ON memory_comments
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Add comments for documentation
COMMENT ON TABLE memory_likes IS 'User likes on memories with RLS policies for privacy and friend access';
COMMENT ON TABLE memory_comments IS 'User comments on memories with RLS policies for privacy and friend access';
