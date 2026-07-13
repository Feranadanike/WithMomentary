-- Privacy-Correct RLS Fix for Likes and Comments
-- This maintains friend-only privacy while allowing functionality

-- 1. Fix memory_likes table with proper privacy
ALTER TABLE memory_likes ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view likes on memories they can see" ON memory_likes;
DROP POLICY IF EXISTS "Users can add likes" ON memory_likes;
DROP POLICY IF EXISTS "Users can remove their own likes" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can like memories" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can view likes" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can unlike memories" ON memory_likes;
DROP POLICY IF EXISTS "Allow all authenticated users to view likes" ON memory_likes;
DROP POLICY IF EXISTS "Allow all authenticated users to add likes" ON memory_likes;
DROP POLICY IF EXISTS "Allow users to remove their own likes" ON memory_likes;

-- Create privacy-correct policies for memory_likes
CREATE POLICY "Users can view likes on memories they can see" ON memory_likes
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_likes.memory_id
      AND (
        -- User can see their own memories
        memories.user_id = auth.uid() 
        OR
        -- User can see friends' memories (if they are friends)
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (
            (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
            OR 
            (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          )
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can add likes to memories they can see" ON memory_likes
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_likes.memory_id
      AND (
        -- User can like their own memories
        memories.user_id = auth.uid() 
        OR
        -- User can like friends' memories (if they are friends)
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (
            (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
            OR 
            (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          )
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can remove their own likes" ON memory_likes
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 2. Fix memory_comments table with proper privacy
ALTER TABLE memory_comments ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view comments on memories they can see" ON memory_comments;
DROP POLICY IF EXISTS "Users can add comments" ON memory_comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can comment on memories" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can view comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can update their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can delete their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Allow all authenticated users to view comments" ON memory_comments;
DROP POLICY IF EXISTS "Allow all authenticated users to add comments" ON memory_comments;
DROP POLICY IF EXISTS "Allow users to update their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Allow users to delete their own comments" ON memory_comments;

-- Create privacy-correct policies for memory_comments
CREATE POLICY "Users can view comments on memories they can see" ON memory_comments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_comments.memory_id
      AND (
        -- User can see comments on their own memories
        memories.user_id = auth.uid() 
        OR
        -- User can see comments on friends' memories (if they are friends)
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (
            (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
            OR 
            (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          )
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can add comments to memories they can see" ON memory_comments
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM memories
      WHERE memories.id = memory_comments.memory_id
      AND (
        -- User can comment on their own memories
        memories.user_id = auth.uid() 
        OR
        -- User can comment on friends' memories (if they are friends)
        (memories.privacy = 'friends' AND EXISTS (
          SELECT 1 FROM friends
          WHERE (
            (friends.user_id = auth.uid() AND friends.friend_id = memories.user_id)
            OR 
            (friends.friend_id = auth.uid() AND friends.user_id = memories.user_id)
          )
          AND friends.status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can update their own comments" ON memory_comments
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own comments" ON memory_comments
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 3. Keep notifications simple (they're already working)
-- Notifications don't need privacy restrictions since they're user-specific

-- 4. Verify policies
SELECT 'Privacy-correct RLS policies have been applied!' as result;
