/*
  # Add Memory Tags Table for User Tagging

  1. New Tables
    - `memory_tags` - Track which users are tagged in memories

  2. Security
    - Enable RLS on memory_tags table
    - Add policies for tagged users to see memories

  3. Features
    - Many-to-many relationship between memories and users
    - Support for tagging users in memories
    - Enhanced privacy controls
*/

-- Memory tags table (for tagging users in memories)
CREATE TABLE IF NOT EXISTS memory_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id uuid NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  tagged_user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(memory_id, tagged_user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_memory_tags_memory_id ON memory_tags(memory_id);
CREATE INDEX IF NOT EXISTS idx_memory_tags_tagged_user_id ON memory_tags(tagged_user_id);

-- Enable Row Level Security
ALTER TABLE memory_tags ENABLE ROW LEVEL SECURITY;

-- Memory tags policies
CREATE POLICY "Users can view tags on memories they can see" ON memory_tags
  FOR SELECT TO authenticated USING (
    memory_id IN (
      SELECT id FROM memories 
      WHERE privacy = 'public' 
         OR user_id = auth.uid()
         OR user_id IN (
           SELECT friend_id FROM friends 
           WHERE user_id = auth.uid() AND status = 'accepted'
           UNION
           SELECT user_id FROM friends 
           WHERE friend_id = auth.uid() AND status = 'accepted'
         )
    )
  );

CREATE POLICY "Users can tag others in their memories" ON memory_tags
  FOR INSERT TO authenticated WITH CHECK (
    memory_id IN (
      SELECT id FROM memories WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Memory owners can remove tags" ON memory_tags
  FOR DELETE TO authenticated USING (
    memory_id IN (
      SELECT id FROM memories WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Tagged users can remove themselves" ON memory_tags
  FOR DELETE TO authenticated USING (tagged_user_id = auth.uid());

-- Update memories policies to include friend visibility
DROP POLICY IF EXISTS "Users can view public memories and own memories" ON memories;

CREATE POLICY "Users can view memories based on privacy and friendship" ON memories
  FOR SELECT TO authenticated USING (
    privacy = 'public' 
    OR user_id = auth.uid()
    OR (
      privacy = 'friends' AND user_id IN (
        SELECT friend_id FROM friends 
        WHERE user_id = auth.uid() AND status = 'accepted'
        UNION
        SELECT user_id FROM friends 
        WHERE friend_id = auth.uid() AND status = 'accepted'
      )
    )
    OR id IN (
      SELECT memory_id FROM memory_tags WHERE tagged_user_id = auth.uid()
    )
  );