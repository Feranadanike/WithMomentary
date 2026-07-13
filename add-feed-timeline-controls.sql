-- ============================================
-- Add Feed and Timeline Control to Memory Tags
-- ============================================
-- This adds columns to control whether tagged users
-- see memories in their Feed vs Timeline

-- Add new columns to memory_tags table
ALTER TABLE memory_tags 
ADD COLUMN IF NOT EXISTS hidden_from_feed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS added_to_timeline boolean DEFAULT false;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_memory_tags_hidden_from_feed ON memory_tags(tagged_user_id, hidden_from_feed);
CREATE INDEX IF NOT EXISTS idx_memory_tags_added_to_timeline ON memory_tags(tagged_user_id, added_to_timeline);

-- Add policy to allow tagged users to update their feed/timeline preferences
CREATE POLICY "Tagged users can update their feed/timeline preferences" ON memory_tags
  FOR UPDATE TO authenticated USING (tagged_user_id = auth.uid())
  WITH CHECK (tagged_user_id = auth.uid());

-- Add comment for documentation
COMMENT ON COLUMN memory_tags.hidden_from_feed IS 'User has removed this tagged memory from their feed';
COMMENT ON COLUMN memory_tags.added_to_timeline IS 'User has explicitly added this tagged memory to their timeline';
