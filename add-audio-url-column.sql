-- Add audio_url column to memories table
-- Run this in your Supabase SQL Editor

-- Add the audio_url column to the memories table
ALTER TABLE memories 
ADD COLUMN IF NOT EXISTS audio_url text;

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'memories' 
AND column_name IN ('image_url', 'audio_url', 'video_url')
ORDER BY column_name;
