-- Fix Notifications Table RLS Policies
-- This script only fixes notification permissions so users can receive notifications

-- Drop existing notification policies if they exist
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can insert notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;

-- Create notification policies
-- Allow users to view their own notifications
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT TO authenticated
  USING (to_user_id = auth.uid());

-- Allow users to insert notifications (for tagging, comments, etc.)
CREATE POLICY "Users can insert notifications" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (true); -- Allow any authenticated user to create notifications

-- Allow users to update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE TO authenticated
  USING (to_user_id = auth.uid())
  WITH CHECK (to_user_id = auth.uid());

-- Ensure RLS is enabled on notifications table
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Add comment for documentation
COMMENT ON TABLE notifications IS 'User notifications with RLS policies for viewing and creating';
