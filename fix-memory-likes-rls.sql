-- Fix memory_likes RLS policies to prevent 406 errors
-- Run this in your Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view likes on public memories" ON memory_likes;
DROP POLICY IF EXISTS "Users can like memories" ON memory_likes;
DROP POLICY IF EXISTS "Users can unlike memories" ON memory_likes;

-- Create new, more permissive policies
CREATE POLICY "Users can view all likes" ON memory_likes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can like any memory" ON memory_likes
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unlike their own likes" ON memory_likes
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Verify policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'memory_likes';


