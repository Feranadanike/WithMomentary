-- Fix Memory Type Constraint
-- Run this in your Supabase SQL Editor

-- Drop the existing constraint
ALTER TABLE memories DROP CONSTRAINT IF EXISTS memories_type_check;

-- Create new constraint that allows 'audio' (which your app uses)
ALTER TABLE memories ADD CONSTRAINT memories_type_check 
CHECK (type IN ('text', 'image', 'audio'));

-- Verify the constraint was updated
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conname = 'memories_type_check';
