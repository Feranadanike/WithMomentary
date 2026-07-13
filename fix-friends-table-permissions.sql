-- ============================================
-- FIX FRIENDS TABLE PERMISSIONS AND CONSTRAINTS
-- Run this in your Supabase SQL Editor
-- ============================================

-- First, let's check what RLS policies exist on the friends table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'friends';

-- Let's also check the table constraints
SELECT conname, contype, pg_get_constraintdef(oid) as definition
FROM pg_constraint 
WHERE conrelid = 'friends'::regclass;

-- Now let's create a proper DELETE policy for friends
-- This allows users to delete friendships they are part of
DROP POLICY IF EXISTS "Users can delete their own friendships" ON friends;

CREATE POLICY "Users can delete their own friendships" ON friends
FOR DELETE USING (
  auth.uid() = user_id OR auth.uid() = friend_id
);

-- Also ensure users can select their friendships (needed for the delete operation)
DROP POLICY IF EXISTS "Users can view their friendships" ON friends;

CREATE POLICY "Users can view their friendships" ON friends
FOR SELECT USING (
  auth.uid() = user_id OR auth.uid() = friend_id
);

-- Let's also add an UPDATE policy in case we want to change status instead of delete
DROP POLICY IF EXISTS "Users can update their friendships" ON friends;

CREATE POLICY "Users can update their friendships" ON friends
FOR UPDATE USING (
  auth.uid() = user_id OR auth.uid() = friend_id
) WITH CHECK (
  auth.uid() = user_id OR auth.uid() = friend_id
);

-- Update the status constraint to allow 'removed' status
-- First check current constraint
DO $$ 
BEGIN
  -- Try to drop the existing constraint
  ALTER TABLE friends DROP CONSTRAINT IF EXISTS friends_status_check;
  
  -- Add new constraint with 'removed' status
  ALTER TABLE friends ADD CONSTRAINT friends_status_check 
    CHECK (status IN ('pending', 'accepted', 'blocked', 'removed'));
    
  RAISE NOTICE 'Status constraint updated to include removed status';
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Could not update constraint: %', SQLERRM;
END $$;

-- Enable RLS on friends table (if not already enabled)
ALTER TABLE friends ENABLE ROW LEVEL SECURITY;

SELECT 'Friends table permissions and constraints fixed!' as result;
