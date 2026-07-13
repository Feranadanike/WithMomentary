-- Fix Memories Table RLS Policies
-- This script fixes Row Level Security policies for the memories table

-- First, let's check what policies exist
-- (This is just for reference, we'll recreate them)

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own memories" ON memories;
DROP POLICY IF EXISTS "Users can view their own memories and friends' memories" ON memories;
DROP POLICY IF EXISTS "Users can update their own memories" ON memories;
DROP POLICY IF EXISTS "Users can delete their own memories" ON memories;

-- Create new policies
-- Allow users to insert their own memories
CREATE POLICY "Users can insert their own memories" ON memories
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow users to view their own memories and friends' memories
CREATE POLICY "Users can view their own memories and friends' memories" ON memories
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR 
    privacy = 'friends' AND EXISTS (
      SELECT 1 FROM friends 
      WHERE (user_id = auth.uid() AND friend_id = memories.user_id) 
         OR (friend_id = auth.uid() AND user_id = memories.user_id)
      AND status = 'accepted'
    )
  );

-- Allow users to update their own memories
CREATE POLICY "Users can update their own memories" ON memories
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own memories
CREATE POLICY "Users can delete their own memories" ON memories
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Ensure RLS is enabled
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Add comment for documentation
COMMENT ON TABLE memories IS 'User memories with RLS policies for privacy and friend access';
