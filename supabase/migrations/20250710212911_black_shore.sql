/*
  # Add Friends Privacy Option to Memories

  1. Changes
    - Add 'friends' as a privacy option for memories
    - Update memory privacy constraint

  2. Security
    - Maintain existing RLS policies
    - Enhanced privacy controls
*/

-- Update the privacy constraint to include 'friends'
ALTER TABLE memories DROP CONSTRAINT IF EXISTS memories_privacy_check;
ALTER TABLE memories ADD CONSTRAINT memories_privacy_check 
  CHECK (privacy IN ('private', 'public', 'friends'));

-- Update default privacy to 'friends' for better privacy by default
ALTER TABLE memories ALTER COLUMN privacy SET DEFAULT 'friends';