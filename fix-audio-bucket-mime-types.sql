-- Fix Audio Bucket to Allow WebM Format
-- Run this in your Supabase SQL Editor

-- Update the memory-audio bucket to allow webm format
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'audio/mpeg', 
  'audio/mp4', 
  'audio/wav', 
  'audio/m4a', 
  'audio/ogg',
  'audio/webm',  -- Add webm support
  'audio/webm;codecs=opus'  -- WebM with opus codec
]
WHERE id = 'memory-audio';

-- Verify the update
SELECT id, name, allowed_mime_types 
FROM storage.buckets 
WHERE id = 'memory-audio';


