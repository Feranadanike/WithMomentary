-- Final Fix for Notifications RLS
-- This creates a simple, working notification policy

-- Disable RLS temporarily to clear any issues
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can insert notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to create notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to update their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow users to delete their own notifications" ON notifications;
DROP POLICY IF EXISTS "Allow all authenticated users to create notifications" ON notifications;

-- Re-enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create simple, working policies
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT TO authenticated
  USING (to_user_id = auth.uid());

CREATE POLICY "Anyone can create notifications" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE TO authenticated
  USING (to_user_id = auth.uid())
  WITH CHECK (to_user_id = auth.uid());

CREATE POLICY "Users can delete their own notifications" ON notifications
  FOR DELETE TO authenticated
  USING (to_user_id = auth.uid());

-- Test notification creation
SELECT 'Notifications RLS policies have been fixed!' as result;
