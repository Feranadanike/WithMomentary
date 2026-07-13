/*
  # Add Custom Memory Date Column
  
  1. Changes
    - Add memory_date column to memories table
    - Allow users to set custom dates for memories
    - Default to created_at if not specified
    - Enable backdating memories (e.g., from 2004)
  
  2. Features
    - Memory date can be different from created_at
    - Support for historical memory journaling
    - Timeline sorted by memory_date, not created_at
*/

-- Add memory_date column to memories table
ALTER TABLE memories 
ADD COLUMN IF NOT EXISTS memory_date timestamptz DEFAULT now();

-- Update existing memories to use created_at as memory_date
UPDATE memories 
SET memory_date = created_at 
WHERE memory_date IS NULL;

-- Create index for sorting by memory_date
CREATE INDEX IF NOT EXISTS idx_memories_memory_date ON memories(memory_date DESC);

-- Add helpful comment
COMMENT ON COLUMN memories.memory_date IS 'The actual date when the memory occurred (can be different from created_at for backdating)';

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'memories' 
AND column_name = 'memory_date';


