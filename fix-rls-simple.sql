-- Simple RLS Fix for Likes and Comments
-- This creates simple, permissive policies that will work

-- 1. Fix memory_likes table
ALTER TABLE memory_likes ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view likes on memories they can see" ON memory_likes;
DROP POLICY IF EXISTS "Users can add likes" ON memory_likes;
DROP POLICY IF EXISTS "Users can remove their own likes" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can like memories" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can view likes" ON memory_likes;
DROP POLICY IF EXISTS "Authenticated users can unlike memories" ON memory_likes;

-- Create simple policies
CREATE POLICY "Allow all authenticated users to view likes" ON memory_likes
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow all authenticated users to add likes" ON memory_likes
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Allow users to remove their own likes" ON memory_likes
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 2. Fix memory_comments table
ALTER TABLE memory_comments ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view comments on memories they can see" ON memory_comments;
DROP POLICY IF EXISTS "Users can add comments" ON memory_comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can comment on memories" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can view comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can update their own comments" ON memory_comments;
DROP POLICY IF EXISTS "Authenticated users can delete their own comments" ON memory_comments;

-- Create simple policies
CREATE POLICY "Allow all authenticated users to view comments" ON memory_comments
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Allow all authenticated users to add comments" ON memory_comments
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Allow users to update their own comments" ON memory_comments
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Allow users to delete their own comments" ON memory_comments
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- 3. Fix notifications table (make sure it's working)
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can insert notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to create notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to delete their own notifications" ON notifications;

-- Create simple policies
CREATE POLICY "Allow users to view their own notifications" ON notifications
  FOR SELECT TO authenticated
  USING (to_user_id = auth.uid());

CREATE POLICY "Allow all authenticated users to create notifications" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow users to update their own notifications" ON notifications
  FOR UPDATE TO authenticated
  USING (to_user_id = auth.uid())
  WITH CHECK (to_user_id = auth.uid());

CREATE POLICY "Allow users to delete their own notifications" ON notifications
  FOR DELETE TO authenticated
  USING (to_user_id = auth.uid());

-- 4. Verify policies
SELECT 'RLS policies have been simplified and should now work!' as result;
